const express = require("express");
const router = express.Router();
const { getDatabase, saveToFile } = require("../db");
const { isValidDate, getTodayString } = require("../utils/date");
const { OPENING_HOUR, CLOSING_HOUR, formatHourLabel } = require("../utils/time");

/** Kirim respons error JSON dengan bentuk konsisten { error, ...extra } */
function sendError(res, status, error, extra = {}) {
  return res.status(status).json({ error, ...extra });
}

// ============================================================
//  GET /api/bookings?date=YYYY-MM-DD
//  Mengembalikan daftar jam yang sudah dibooking pada tanggal
//  tertentu (sudah di-expand berdasarkan durasi).
//  Contoh respons:
//    { date: "2026-07-20", booked_times: [10, 11, 14], total: 3 }
// ============================================================
router.get("/", (req, res) => {
  const { date } = req.query;

  // Validasi: date wajib diisi
  if (!date) {
    return sendError(res, 400, 'Parameter "date" wajib diisi (format: YYYY-MM-DD).');
  }

  // Validasi: tanggal harus valid secara kalender
  if (!isValidDate(date)) {
    return sendError(
      res,
      400,
      `"${date}" bukan tanggal yang valid. Gunakan format YYYY-MM-DD dengan nilai kalender yang benar.`
    );
  }

  try {
    const db = getDatabase();
    const results = db.exec(
      "SELECT booking_time, duration FROM bookings WHERE booking_date = ? ORDER BY booking_time",
      [date]
    );

    // Expand durasi: setiap booking menghasilkan N slot jam
    const bookedTimes = [];
    if (results.length > 0) {
      for (const row of results[0].values) {
        const start = row[0];
        const duration = row[1] || 1; // fallback 1 untuk data lama tanpa durasi
        for (let h = start; h < start + duration; h++) {
          bookedTimes.push(h);
        }
      }
    }

    return res.json({
      date,
      booked_times: bookedTimes,
      total: bookedTimes.length,
    });
  } catch (err) {
    console.error("GET /api/bookings error:", err.message);
    return sendError(res, 500, "Gagal mengambil data booking.");
  }
});

// ============================================================
//  POST /api/bookings
//  Membuat booking baru dengan validasi anti-bentrok jadwal
//  (mendukung durasi multi-jam).
//  Body: { name, whatsapp, booking_date, booking_time, duration? }
// ============================================================
router.post("/", (req, res) => {
  const { name, whatsapp, booking_date, booking_time, duration } = req.body;

  // Default duration = 1
  const dur = duration !== undefined ? duration : 1;

  // --- Validasi input ---
  const errors = [];

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    errors.push('"name" wajib diisi.');
  }

  if (!whatsapp || typeof whatsapp !== "string" || whatsapp.trim().length === 0) {
    errors.push('"whatsapp" wajib diisi.');
  }

  // Validasi: tanggal harus valid secara kalender
  if (!booking_date || !isValidDate(booking_date)) {
    errors.push('"booking_date" wajib diisi dengan format YYYY-MM-DD dan nilai kalender yang benar.');
  }

  // Validasi: tidak boleh booking untuk tanggal yang sudah lewat
  if (isValidDate(booking_date) && booking_date < getTodayString()) {
    errors.push(`"booking_date" tidak boleh tanggal yang sudah lewat (${booking_date} < hari ini ${getTodayString()}).`);
  }

  if (booking_time === undefined || booking_time === null || !Number.isInteger(booking_time)) {
    errors.push('"booking_time" wajib diisi sebagai integer (contoh: 10 untuk jam 10:00).');
  } else if (booking_time < OPENING_HOUR || booking_time > CLOSING_HOUR) {
    errors.push(`"booking_time" harus berada dalam rentang ${OPENING_HOUR}–${CLOSING_HOUR} (jam operasional studio).`);
  }

  if (!Number.isInteger(dur) || dur < 1) {
    errors.push('"duration" harus berupa integer ≥ 1.');
  }

  // Validasi: durasi tidak boleh melebihi jam operasional
  if (Number.isInteger(booking_time) && Number.isInteger(dur) && dur >= 1) {
    const endTime = booking_time + dur - 1;
    if (endTime > CLOSING_HOUR) {
      errors.push(
        `Durasi ${dur} jam mulai pukul ${formatHourLabel(booking_time)} melebihi jam operasional (maks ${formatHourLabel(CLOSING_HOUR)}). Maksimal durasi: ${CLOSING_HOUR - booking_time + 1} jam.`
      );
    }
  }

  if (errors.length > 0) {
    return sendError(res, 400, "Validasi gagal.", { details: errors });
  }

  // --- Validasi anti-bentrok dengan rentang ---
  try {
    const db = getDatabase();
    const reqStart = booking_time;
    const reqEnd = booking_time + dur - 1;

    // Ambil semua booking di tanggal yang sama
    const existingResults = db.exec(
      "SELECT id, name, booking_time, duration FROM bookings WHERE booking_date = ?",
      [booking_date]
    );

    // Cek overlap dengan setiap booking yang sudah ada
    if (existingResults.length > 0) {
      for (const row of existingResults[0].values) {
        const existStart = row[2];
        const existDuration = row[3] || 1;
        const existEnd = existStart + existDuration - 1;

        // Rumus overlap: reqStart <= existEnd DAN reqEnd >= existStart
        if (reqStart <= existEnd && reqEnd >= existStart) {
          return sendError(res, 409, "Jam sudah terisi.", {
            message:
              `Jam ${formatHourLabel(booking_time)} – ${formatHourLabel(reqEnd + 1)} ` +
              `pada tanggal ${booking_date} bentrok dengan booking lain ` +
              `(${row[1]}, ${formatHourLabel(existStart)}–${formatHourLabel(existEnd + 1)}). ` +
              `Silakan pilih jam lain.`,
          });
        }
      }
    }

    // --- Simpan booking ---
    const trimmedName = name.trim();
    const trimmedWa = whatsapp.trim();

    db.run(
      "INSERT INTO bookings (name, whatsapp, booking_date, booking_time, duration) VALUES (?, ?, ?, ?, ?)",
      [trimmedName, trimmedWa, booking_date, booking_time, dur]
    );

    // Dapatkan ID yang baru di-insert
    const lastIdResult = db.exec("SELECT last_insert_rowid()");
    const newId = lastIdResult[0].values[0][0];

    // Simpan ke file
    saveToFile();

    return res.status(201).json({
      message: "Booking berhasil!",
      booking: {
        id: newId,
        name: trimmedName,
        whatsapp: trimmedWa,
        booking_date,
        booking_time,
        duration: dur,
        end_time: reqEnd,
      },
    });
  } catch (err) {
    // Tangani pelanggaran UNIQUE index (double-booking start time yang sama)
    if (err.message && err.message.includes("UNIQUE constraint failed")) {
      return sendError(res, 409, "Jam sudah terisi.", {
        message: `Jam ${formatHourLabel(booking_time)} pada tanggal ${booking_date} sudah dibooking oleh pelanggan lain. Silakan pilih jam lain.`,
      });
    }

    console.error("POST /api/bookings error:", err.message);
    return sendError(res, 500, "Gagal menyimpan booking.");
  }
});

module.exports = router;

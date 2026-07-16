const express = require("express");
const router = express.Router();
const { getDatabase, saveToFile } = require("../db");

// ============================================================
//  Helper: validasi tanggal asli (bukan hanya format regex)
// ============================================================
function isValidDate(str) {
  // Cek format dasar
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;

  // Parse dan cek apakah tanggal benar-benar valid
  // Gunakan "T00:00:00" untuk menghindari timezone shift
  const parsed = new Date(str + "T00:00:00");
  if (isNaN(parsed.getTime())) return false;

  // Cek apakah hasil parse sesuai input (cegah rollover seperti Feb 30 → Mar 2)
  const [y, m, d] = str.split("-").map(Number);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() + 1 === m &&
    parsed.getDate() === d
  );
}

/**
 * Dapatkan string hari ini dalam format YYYY-MM-DD (waktu lokal).
 */
function getTodayString() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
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
    return res.status(400).json({
      error: 'Parameter "date" wajib diisi (format: YYYY-MM-DD).',
    });
  }

  // Validasi: tanggal harus valid secara kalender
  if (!isValidDate(date)) {
    return res.status(400).json({
      error: `"${date}" bukan tanggal yang valid. Gunakan format YYYY-MM-DD dengan nilai kalender yang benar.`,
    });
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
    return res.status(500).json({ error: "Gagal mengambil data booking." });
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
  } else if (booking_time < 8 || booking_time > 22) {
    errors.push('"booking_time" harus berada dalam rentang 8–22 (jam operasional studio).');
  }

  if (!Number.isInteger(dur) || dur < 1) {
    errors.push('"duration" harus berupa integer ≥ 1.');
  }

  // Validasi: durasi tidak boleh melebihi jam operasional (maks jam 22)
  if (Number.isInteger(booking_time) && Number.isInteger(dur) && dur >= 1) {
    const endTime = booking_time + dur - 1;
    if (endTime > 22) {
      errors.push(
        `Durasi ${dur} jam mulai pukul ${String(booking_time).padStart(2, "0")}:00 melebihi jam operasional (maks 22:00). Maksimal durasi: ${22 - booking_time + 1} jam.`
      );
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Validasi gagal.", details: errors });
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
          return res.status(409).json({
            error: "Jam sudah terisi.",
            message:
              `Jam ${String(booking_time).padStart(2, "0")}:00 – ${String(reqEnd + 1).padStart(2, "0")}:00 ` +
              `pada tanggal ${booking_date} bentrok dengan booking lain ` +
              `(${row[1]}, ${String(existStart).padStart(2, "0")}:00–${String(existEnd + 1).padStart(2, "0")}:00). ` +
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
      return res.status(409).json({
        error: "Jam sudah terisi.",
        message: `Jam ${String(booking_time).padStart(2, "0")}:00 pada tanggal ${booking_date} sudah dibooking oleh pelanggan lain. Silakan pilih jam lain.`,
      });
    }

    console.error("POST /api/bookings error:", err.message);
    return res.status(500).json({ error: "Gagal menyimpan booking." });
  }
});

module.exports = router;

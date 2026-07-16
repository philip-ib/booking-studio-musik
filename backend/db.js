const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "bookings.db");

let db = null;

/**
 * Inisialisasi database: load dari file jika ada, atau buat baru.
 * Wajib dipanggil sekali sebelum server menerima request.
 */
async function initDatabase() {
  const SQL = await initSqlJs();

  // Load dari file jika sudah ada
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Buat tabel bookings (jika belum ada)
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT    NOT NULL,
      whatsapp      TEXT    NOT NULL,
      booking_date  TEXT    NOT NULL,
      booking_time  INTEGER NOT NULL,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // Index unik untuk mencegah double-booking start time di level database
  db.run(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_date_time
    ON bookings(booking_date, booking_time)
  `);

  // Migrasi: tambah kolom duration (jika belum ada)
  // Gunakan try-catch karena ALTER TABLE ADD COLUMN gagal jika kolom sudah ada
  try {
    db.run("ALTER TABLE bookings ADD COLUMN duration INTEGER NOT NULL DEFAULT 1");
  } catch (_e) {
    // Kolom sudah ada — tidak perlu ditambahkan
  }

  // Simpan ke disk
  saveToFile();

  console.log("✅ Database SQLite siap.");
  return db;
}

/** Simpan database ke file .db */
function saveToFile() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

/** Dapatkan instance database yang sudah diinisialisasi */
function getDatabase() {
  if (!db) {
    throw new Error("Database belum diinisialisasi. Panggil initDatabase() terlebih dahulu.");
  }
  return db;
}

module.exports = { initDatabase, getDatabase, saveToFile };

// ============================================================
//  Helper tanggal untuk routes.
// ============================================================

/**
 * Validasi tanggal asli (bukan hanya format regex).
 */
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

module.exports = { isValidDate, getTodayString };

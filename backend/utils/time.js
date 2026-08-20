// ============================================================
//  Helper waktu & konstanta jam operasional studio.
//  ⚠️ WAJIB disinkronkan dengan frontend/src/constants.js
// ============================================================

/** Jam mulai terawal yang bisa dibooking */
const OPENING_HOUR = 8;

/** Jam mulai terakhir yang boleh dibooking */
const CLOSING_HOUR = 22;

/**
 * Format jam menjadi label "HH:00", contoh: 9 → "09:00".
 */
function formatHourLabel(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

module.exports = { OPENING_HOUR, CLOSING_HOUR, formatHourLabel };

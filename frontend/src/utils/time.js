// ⚠️ WAJIB disinkronkan dengan backend/utils/time.js

/**
 * Format jam menjadi label "HH:00", contoh: 9 → "09:00".
 */
export function formatHourLabel(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

// ============================================================
//  Konstanta bersama frontend.
//  ⚠️ Jam operasional WAJIB disinkronkan dengan backend/utils/time.js
// ============================================================

/** Jam mulai terawal yang bisa dibooking */
export const OPENING_HOUR = 8;

/** Jam mulai terakhir yang boleh dibooking */
export const CLOSING_HOUR = 22;

/** Daftar jam yang ditampilkan di grid, contoh: [8, 9, ..., 22] */
export const HOURS = Array.from(
  { length: CLOSING_HOUR - OPENING_HOUR + 1 },
  (_, i) => i + OPENING_HOUR
);

/** Label jam operasional untuk footer */
export const OPERATING_HOURS_LABEL = "08:00 – 22:00";

// --- Gaya bersama ---
// Catatan: string class harus literal penuh (tanpa konkatenasi dinamis)
// agar terdeteksi oleh scanner Tailwind v4.

/** Gaya input/select form */
export const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all";

/** Gaya label section (judul kecil) */
export const SECTION_LABEL_CLASS =
  "text-sm font-medium text-slate-300 uppercase tracking-wider";

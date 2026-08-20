import { SECTION_LABEL_CLASS } from "../constants";

/**
 * DatePicker — Input pemilih tanggal.
 * Props:
 *   value    {string}  YYYY-MM-DD
 *   onChange {(date: string) => void}
 */
export default function DatePicker({ value, onChange }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <label
        htmlFor="booking-date"
        className={SECTION_LABEL_CLASS}
      >
        Pilih Tanggal
      </label>
      <input
        id="booking-date"
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full max-w-xs rounded-xl border border-white/20 bg-white/10 px-4 py-3
                   text-center text-white text-lg font-semibold
                   focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent
                   transition-all cursor-pointer
                   [color-scheme:dark]"
      />
    </div>
  );
}

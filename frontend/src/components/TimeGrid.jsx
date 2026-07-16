const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 8..22

/**
 * TimeGrid — Grid tombol jam 08:00 s/d 22:00.
 * Props:
 *   bookedTimes {number[]}   jam yang sudah dipesan, contoh: [10, 14]
 *   onTimeClick {(hour: number) => void}
 */
export default function TimeGrid({ bookedTimes, onTimeClick }) {
  return (
    <div className="mt-8">
      <h2 className="mb-4 text-center text-sm font-medium text-slate-300 uppercase tracking-wider">
        Pilih Jam
      </h2>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {HOURS.map((hour) => {
          const isBooked = bookedTimes.includes(hour);
          const timeLabel = `${String(hour).padStart(2, "0")}:00`;

          return isBooked ? (
            /* Tombol merah — sudah dibooking */
            <button
              key={hour}
              disabled
              className="rounded-xl bg-red-500/20 border border-red-500/30 px-3 py-4
                         text-sm font-semibold text-red-400/60 cursor-not-allowed
                         transition-all select-none"
              title={`${timeLabel} — Sudah dibooking`}
            >
              <span className="block">{timeLabel}</span>
              <span className="block text-[10px] mt-0.5 text-red-400/40">Terisi</span>
            </button>
          ) : (
            /* Tombol hijau — tersedia */
            <button
              key={hour}
              onClick={() => onTimeClick(hour)}
              className="rounded-xl bg-emerald-500/90 hover:bg-emerald-500 border border-emerald-400/30
                         px-3 py-4 text-sm font-bold text-white
                         shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40
                         hover:-translate-y-0.5 active:translate-y-0
                         transition-all duration-150 cursor-pointer"
              title={`${timeLabel} — Tersedia`}
            >
              <span className="block">{timeLabel}</span>
              <span className="block text-[10px] mt-0.5 text-emerald-200">Booking</span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-emerald-500" />
          Tersedia
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-red-500/40" />
          Terisi
        </span>
      </div>
    </div>
  );
}

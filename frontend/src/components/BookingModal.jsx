import { useState } from "react";
import FormField from "./FormField";
import { CLOSING_HOUR, INPUT_CLASS } from "../constants";
import { formatHourLabel } from "../utils/time";

/**
 * BookingModal — Modal pop-up form booking dengan pilihan durasi.
 * Props:
 *   isOpen    {boolean}
 *   time      {number | null}   jam mulai yang dipilih (8-22)
 *   date      {string}          YYYY-MM-DD
 *   onClose   {() => void}
 *   onSubmit  {({name, whatsapp, duration}) => Promise<void>}
 */
export default function BookingModal({ isOpen, time, date, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [duration, setDuration] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || time === null) return null;

  const startLabel = formatHourLabel(time);
  const endHour = time + duration;
  const endLabel = formatHourLabel(endHour);

  // Max durasi berdasarkan jam operasional (jam tutup)
  const maxDuration = CLOSING_HOUR - time + 1;

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !whatsapp.trim()) {
      alert("Nama dan Nomor WhatsApp wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), whatsapp: whatsapp.trim(), duration });
      // Reset form
      setName("");
      setWhatsapp("");
      setDuration(1);
    } catch {
      // Error sudah ditangani di parent (App.jsx)
    } finally {
      setSubmitting(false);
    }
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={handleOverlayClick}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-5 text-center">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
            {startLabel} – {endLabel}
          </span>
          <p className="mt-1 text-xs text-slate-400">{date}</p>
          <h2 className="mt-2 text-xl font-bold text-slate-800">
            Form Booking
          </h2>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Nama */}
          <FormField id="booking-name" label="Nama">
            <input
              id="booking-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama Anda"
              required
              autoFocus
              className={INPUT_CLASS}
            />
          </FormField>

          {/* WhatsApp */}
          <FormField id="booking-wa" label="Nomor WhatsApp">
            <input
              id="booking-wa"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Contoh: 08123456789"
              required
              className={INPUT_CLASS}
            />
          </FormField>

          {/* Durasi */}
          <FormField id="booking-duration" label="Durasi">
            <select
              id="booking-duration"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className={`${INPUT_CLASS} cursor-pointer bg-white`}
            >
              {Array.from({ length: maxDuration }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {d} jam {d > 1 ? `(sampai ${formatHourLabel(time + d)})` : ""}
                </option>
              ))}
            </select>
            {maxDuration <= 2 && (
              <p className="mt-1 text-xs text-amber-600">
                Maksimal {maxDuration} jam dari jam {startLabel} (batas operasional {formatHourLabel(CLOSING_HOUR)}).
              </p>
            )}
          </FormField>

          {/* Tombol */}
          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium
                         text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer
                         disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white
                         hover:bg-emerald-700 active:bg-emerald-800
                         shadow-lg shadow-emerald-600/30
                         transition-all cursor-pointer
                         disabled:opacity-50 disabled:cursor-wait"
            >
              {submitting ? "Menyimpan..." : "Konfirmasi Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

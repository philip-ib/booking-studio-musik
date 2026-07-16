import { useState, useEffect, useCallback } from "react";
import DatePicker from "./components/DatePicker";
import TimeGrid from "./components/TimeGrid";
import BookingModal from "./components/BookingModal";
import { getBookings, createBooking } from "./api";

/**
 * Format tanggal hari ini sebagai YYYY-MM-DD (waktu lokal).
 */
function getTodayString() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function App() {
  const [selectedDate, setSelectedDate] = useState(getTodayString);
  const [bookedTimes, setBookedTimes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTime, setSelectedTime] = useState(null);

  // --- Fetch bookings setiap kali tanggal berubah ---
  const fetchBookings = useCallback(async (date) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getBookings(date);
      setBookedTimes(Array.isArray(data.booked_times) ? data.booked_times : []);
    } catch (err) {
      setError("Gagal mengambil data booking. Pastikan server backend berjalan.");
      setBookedTimes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings(selectedDate);
  }, [selectedDate, fetchBookings]);

  // --- Handler: klik jam kosong ---
  function handleTimeClick(hour) {
    setSelectedTime(hour);
    setModalOpen(true);
  }

  // --- Handler: tutup modal ---
  function handleModalClose() {
    setModalOpen(false);
    setSelectedTime(null);
  }

  // --- Handler: submit booking ---
  async function handleBookingSubmit({ name, whatsapp, duration }) {
    try {
      await createBooking({
        name,
        whatsapp,
        booking_date: selectedDate,
        booking_time: selectedTime,
        duration,
      });

      // Tutup modal
      handleModalClose();

      // Hitung jam selesai untuk alert
      const startLabel = `${String(selectedTime).padStart(2, "0")}:00`;
      const endLabel = `${String(selectedTime + duration).padStart(2, "0")}:00`;

      // Tampilkan alert sukses
      alert(
        `Booking berhasil!\n\nNama: ${name}\nJam: ${startLabel} – ${endLabel} (${duration} jam)\nTanggal: ${selectedDate}`
      );

      // Refresh grid
      await fetchBookings(selectedDate);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Gagal melakukan booking. Coba lagi.";
      alert(message);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-16">
        {/* ---- Header ---- */}
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
            🎵 Studio Musik
          </h1>
          <p className="mt-3 text-lg text-slate-400">
            Pilih tanggal, pilih jam, dan booking studio impianmu.
          </p>
        </header>

        {/* ---- Card utama ---- */}
        <div className="rounded-2xl bg-white/5 backdrop-blur border border-white/10 p-6 sm:p-8 shadow-2xl">
          {/* Date Picker */}
          <DatePicker value={selectedDate} onChange={setSelectedDate} />

          {/* Loading / Error */}
          {loading && (
            <p className="mt-8 text-center text-slate-400 animate-pulse">
              Memuat jadwal...
            </p>
          )}
          {error && !loading && (
            <p className="mt-8 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400 text-center">
              {error}
            </p>
          )}

          {/* Grid Jam */}
          {!loading && !error && (
            <TimeGrid
              bookedTimes={bookedTimes}
              onTimeClick={handleTimeClick}
            />
          )}
        </div>

        {/* ---- Footer ---- */}
        <footer className="mt-8 text-center text-xs text-slate-500">
          Jam operasional: 08:00 – 22:00 &middot; Booking Studio Musik © {new Date().getFullYear()}
        </footer>
      </div>

      {/* ---- Modal Booking ---- */}
      <BookingModal
        isOpen={modalOpen}
        time={selectedTime}
        date={selectedDate}
        onClose={handleModalClose}
        onSubmit={handleBookingSubmit}
      />
    </div>
  );
}

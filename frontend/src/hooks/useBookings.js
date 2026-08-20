import { useState, useEffect, useCallback } from "react";
import { getBookings } from "../api";

/**
 * useBookings — ambil daftar jam terbooking untuk sebuah tanggal.
 * Fetch ulang otomatis setiap `date` berubah.
 * @param {string} date - format YYYY-MM-DD
 * @returns {{bookedTimes: number[], loading: boolean, error: string | null, refetch: () => Promise<void>}}
 */
export default function useBookings(date) {
  const [bookedTimes, setBookedTimes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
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
  }, [date]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { bookedTimes, loading, error, refetch };
}

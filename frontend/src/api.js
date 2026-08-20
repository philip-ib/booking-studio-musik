import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

/**
 * Ambil daftar jam yang sudah dibooking pada tanggal tertentu.
 * @param {string} date - Format YYYY-MM-DD
 * @returns {Promise<{date: string, booked_times: number[], total: number}>}
 */
export async function getBookings(date) {
  const res = await api.get("/api/bookings", { params: { date } });
  return res.data;
}

/**
 * Buat booking baru.
 * @param {{name: string, whatsapp: string, booking_date: string, booking_time: number}} data
 * @returns {Promise<{message: string, booking: object}>}
 */
export async function createBooking(data) {
  const res = await api.post("/api/bookings", data);
  return res.data;
}

/**
 * Ekstrak pesan error dari respons API (bentuk { error } / { error, message }).
 * @param {unknown} err
 * @param {string} fallback
 * @returns {string}
 */
export function extractApiError(err, fallback) {
  return err?.response?.data?.message || err?.response?.data?.error || fallback;
}

# PRD Sederhana: Sistem Booking Studio Musik (Ultra-Lean MVP)

## 1. Ringkasan Proyek

Aplikasi satu halaman (Single Page) untuk memeriksa ketersediaan jadwal studio musik dan melakukan booking secara instan tanpa perlu sistem login/registrasi.

### Tech Stack

- **Frontend:** React.js + Tailwind CSS + Axios
- **Backend:** Node.js + Express.js
- **Database:** SQLite atau MySQL/PostgreSQL (Cukup 1 tabel)

---

## 2. Alur Pengguna (User Flow)

1. Pengguna membuka website, lalu memilih **Tanggal**.
2. Sistem menampilkan daftar pilihan **Jam** (08:00 sampai 22:00).
   - Jam yang SUDAH dipesan akan berwarna **Merah** dan tidak bisa diklik.
   - Jam yang KOSONG akan berwarna **Hijau** dan bisa diklik.
3. Pengguna mengklik jam yang kosong, mengisi **Nama** dan **Nomor WhatsApp**, lalu menekan tombol "Konfirmasi Booking".
4. Halaman otomatis terupdate, dan jam yang baru dipesan langsung berubah menjadi **Merah**.

---

## 3. Spesifikasi Database (1 Tabel Saja)

Nama Tabel: `bookings`

- `id` (Primary Key, Auto Increment)
- `name` (String / VARCHAR, Nama pelanggan)
- `whatsapp` (String / VARCHAR, Nomor WA)
- `booking_date` (Date, Format: YYYY-MM-DD)
- `booking_time` (Integer, Contoh: 10 untuk jam 10:00, 14 untuk jam 14:00)

---

## 4. Kebutuhan Backend (Express.js API)

- **`GET /api/bookings?date=YYYY-MM-DD`**
  - Mengambil semua data jam yang sudah terisi pada tanggal yang dipilih.
- **`POST /api/bookings`**
  - Menerima data: `name`, `whatsapp`, `booking_date`, `booking_time`.
  - **Validasi Wajib (Anti-Bentrok):** Sebelum simpan, cek dulu ke database apakah kombinasi `booking_date` dan `booking_time` tersebut sudah ada. Jika sudah ada, kembalikan error `400` dengan pesan "Jam sudah terisi". Jika kosong, simpan data ke database.

---

## 5. Kebutuhan Frontend (React.js)

- **Pilihan Tanggal:** Input type `date` sederhana.
- **Grid Jam:** Looping jam dari 8 sampai 22. Cek apakah jam tersebut ada di dalam data `GET /api/bookings`. Jika ada, beri class Tailwind warna merah/disabled. Jika tidak, beri warna hijau.
- **Modal/Form Booking:** Pop-up sederhana yang muncul saat jam hijau diklik, berisi input Nama dan No. WA, serta tombol Submit untuk memicu `POST /api/bookings`.

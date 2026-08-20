# 🎵 Booking Studio Musik

Aplikasi **single-page** untuk memeriksa ketersediaan jadwal studio musik dan melakukan booking secara instan — tanpa login/registrasi.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS 4, Axios |
| **Backend** | Node.js, Express.js 4 |
| **Database** | SQLite (via sql.js — pure WASM, tanpa native compilation) |

---

## Arsitektur Folder

```
booking_studio_music/
├── PRD.md                          # Product Requirement Document
├── README.md                       # File ini
│
├── backend/
│   ├── package.json
│   ├── server.js                   # Entry point Express (port 3000)
│   ├── db.js                       # Inisialisasi SQLite + migrasi
│   ├── utils/
│   │   ├── date.js                 # Validasi & format tanggal
│   │   └── time.js                 # Konstanta jam operasional + format jam
│   └── routes/
│       └── bookings.js             # GET & POST /api/bookings
│
└── frontend/
    ├── package.json
    ├── vite.config.js              # Vite + React + Tailwind plugin
    ├── index.html
    └── src/
        ├── main.jsx                # React entry point
        ├── App.jsx                 # Halaman utama (state & flow)
        ├── App.css                 # Tailwind directive
        ├── constants.js            # Konstanta bersama (jam operasional, gaya)
        ├── api.js                  # Axios instance + helper API
        ├── utils/
        │   ├── date.js             # Format tanggal
        │   └── time.js             # Format jam
        ├── hooks/
        │   └── useBookings.js      # Fetch daftar booking per tanggal
        └── components/
            ├── DatePicker.jsx      # Input pemilih tanggal
            ├── TimeGrid.jsx        # Grid tombol jam 08:00–22:00
            ├── BookingModal.jsx    # Modal form Nama + WA + Durasi
            └── FormField.jsx       # Wrapper label + kontrol form
```

> **Catatan:** konstanta jam operasional (08:00–22:00) dijaga sinkron antara `frontend/src/constants.js` dan `backend/utils/time.js` — ubah keduanya sekaligus jika jam operasional berubah.

---

## Database Schema

**1 tabel: `bookings`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | INTEGER | Primary Key, Auto Increment |
| `name` | TEXT | Nama pelanggan |
| `whatsapp` | TEXT | Nomor WhatsApp |
| `booking_date` | TEXT | Format `YYYY-MM-DD` |
| `booking_time` | INTEGER | Jam mulai (8–22) |
| `duration` | INTEGER | Durasi dalam jam (default 1) |
| `created_at` | TEXT | Timestamp otomatis |

**Unique Index**: `(booking_date, booking_time)` — mencegah dua booking dengan jam mulai yang sama.

---

## API Endpoints

Base URL: `http://localhost:3000`

### `GET /api/bookings?date=YYYY-MM-DD`

Mengembalikan daftar jam yang sudah terisi pada tanggal tertentu (durasi sudah di-expand).

**Response (200)**:
```json
{
  "date": "2026-07-20",
  "booked_times": [10, 11, 14],
  "total": 3
}
```

### `POST /api/bookings`

Membuat booking baru. Validasi anti-bentrok dua lapis:
1. **Aplikasi** — cek rentang `[start, start + duration - 1]` tidak overlap dengan booking manapun
2. **Database** — UNIQUE index cegah race condition pada jam mulai yang sama

**Body**:
```json
{
  "name": "Budi",
  "whatsapp": "08123456789",
  "booking_date": "2026-07-20",
  "booking_time": 10,
  "duration": 2
}
```

**Response (201)**:
```json
{
  "message": "Booking berhasil!",
  "booking": {
    "id": 1,
    "name": "Budi",
    "whatsapp": "08123456789",
    "booking_date": "2026-07-20",
    "booking_time": 10,
    "duration": 2,
    "end_time": 11
  }
}
```

**Error — bentrok (409)**:
```json
{
  "error": "Jam sudah terisi.",
  "message": "Jam 09:00 – 11:00 pada tanggal 2026-07-20 bentrok dengan booking lain (Budi, 10:00–12:00). Silakan pilih jam lain."
}
```

**Error — validasi (400)**:
```json
{
  "error": "Validasi gagal.",
  "details": [
    "\"booking_date\" tidak boleh tanggal yang sudah lewat (2026-01-01 < hari ini 2026-07-16)."
  ]
}
```

---

## Cara Menjalankan

### Prasyarat

- **Node.js** ≥ 18
- **npm** (disertakan dengan Node.js)

### 1. Clone & Install

```bash
git clone <repo-url>
cd boking_studio_music

# Install backend
cd backend
npm install

# Install frontend
cd ../frontend
npm install
```

### 2. Jalankan Backend

```bash
cd backend
npm start
```

Server berjalan di **http://localhost:3000**.

### 3. Jalankan Frontend

```bash
cd frontend
npm run dev
```

Dev server berjalan di **http://localhost:5173**.

### 4. Buka di Browser

Buka **http://localhost:5173**, pilih tanggal, klik jam hijau, isi form, dan booking!

---

## Environment Variable

| Variable | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port backend (di `server.js`) |
| `VITE_API_URL` | `http://localhost:3000` | URL backend yang dipanggil frontend (di `api.js`) |

Contoh jika backend berjalan di port lain:

```bash
# Saat menjalankan backend
PORT=5000 npm start

# Saat menjalankan frontend
VITE_API_URL=http://localhost:5000 npm run dev
```

---

## Fitur

- **Single-page app** — tanpa page reload, tanpa login
- **Multi-jam booking** — pilih durasi 1–6+ jam per booking
- **Anti-bentrok real-time** — overlap detection di backend dengan dua lapis validasi
- **Grid interaktif** — hijau = tersedia, merah = terisi, klik untuk booking
- **Responsif** — mobile-friendly dengan Tailwind CSS
- **Validasi ketat** — tanggal invalid, tanggal masa lalu, durasi di luar jam operasional semua ditolak

---

## Alur Pengguna

1. Buka halaman → date picker default ke **hari ini**
2. Grid 15 tombol jam (08:00–22:00) muncul — semua **hijau** jika belum ada booking
3. Pilih tanggal lain → grid otomatis refresh via API
4. Klik tombol **hijau** → modal muncul, pilih durasi, isi Nama & WhatsApp
5. Submit → booking tersimpan → modal tutup → alert sukses → grid refresh otomatis
6. Jam yang baru dibooking langsung berubah jadi **merah** & disabled

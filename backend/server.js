const express = require("express");
const cors = require("cors");
const { initDatabase } = require("./db");
const bookingsRouter = require("./routes/bookings");

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(cors());                        // Izinkan akses dari frontend (origin lain)
app.use(express.json());                // Parse body JSON

// --- Routes ---
app.use("/api/bookings", bookingsRouter);

// --- Health check ---
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// --- 404 handler ---
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan." });
});

// --- Global error handler ---
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Terjadi kesalahan pada server." });
});

// --- Inisialisasi database, lalu start server ---
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server booking studio berjalan di http://localhost:${PORT}`);
      console.log(`   GET  /api/bookings?date=YYYY-MM-DD`);
      console.log(`   POST /api/bookings`);
    });
  })
  .catch((err) => {
    console.error("Gagal inisialisasi database:", err);
    process.exit(1);
  });

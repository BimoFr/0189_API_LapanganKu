const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDatabase } = require('./models');
const authRoutes = require('./routes/authRoutes');
const lapanganRoutes = require('./routes/lapanganRoutes');
const slotRoutes = require('./routes/slotRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const pembayaranRoutes = require('./routes/pembayaranRoutes');
const ulasanRoutes = require('./routes/ulasanRoutes');
const errorHandler = require('./middlewares/errorHandler');
const { sendSuccess, sendError } = require('./utils/response');

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Middleware global
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Menyajikan berkas gambar statis (foto lapangan & bukti transfer)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Endpoint health check
app.get('/api/health', (req, res) => {
  return sendSuccess(res, 200, 'Server LapanganKu API berjalan normal');
});

// Routes API sesuai kontrak Bagian 4.4 SRS
app.use('/api/auth', authRoutes);
app.use('/api/lapangan', lapanganRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/pembayaran', pembayaranRoutes);
app.use('/api/ulasan', ulasanRoutes);

// Handler 404 untuk rute tidak dikenal
app.use((req, res) => {
  return sendError(res, 404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`);
});

// Global error handler
app.use(errorHandler);

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`[SERVER] LapanganKu API aktif di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[SERVER] Gagal memulai server:', error.message);
    process.exit(1);
  }
}

startServer();
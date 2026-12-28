# LapanganKu — Backend REST API (`0189_API_LapanganKu`)

Backend REST API untuk aplikasi mobile **LapanganKu** (pemesanan lapangan futsal dan badminton) yang dikembangkan untuk Tugas Akhir mata kuliah **Pengembangan Aplikasi Mobile (PAM) 2026**, Program Studi Teknologi Informasi, Universitas Muhammadiyah Yogyakarta.

* **Pengembang:** Bimo Fadhlurrahman (NIM: `20240140189`)
* **Repository Mobile:** `BimoFr/0189_LapanganKu`
* **Repository API:** `BimoFr/0189_API_LapanganKu`
* **Acuan Spesifikasi:** Final SRS LapanganKu v0.1 (`REQ-1` s.d. `REQ-30`)

---

## 1. Teknologi & Arsitektur

* **Runtime & Framework:** Node.js 20 LTS, Express.js
* **ORM & Database:** Sequelize ORM + MySQL 8.0 (Laragon 6.0)
* **Autentikasi & Keamanan:** JWT Access Token (15 menit) & Refresh Token (7 hari, hash SHA-256 di database) sesuai RFC 7519, hashing password `bcrypt`, otorisasi berbasis peran (`admin` & `pelanggan`), serta validasi MIME & ukuran berkas
* **Unggah Berkas:** `multer` (`image/jpeg` & `image/png`, maks. 2 MB) ke folder lokal `uploads/lapangan/` dan `uploads/bukti/`
* **Integritas Data:** Transaksi basis data atomik (`BEGIN – COMMIT / ROLLBACK`), penguncian baris (`SELECT ... FOR UPDATE`) untuk mencegah *double booking*, serta validasi rentang waktu jadwal WIB (tolak waktu lampau & batas maks. 92 hari ke depan)

---

## 2. Struktur Folder Proyek

* `config/` — Konfigurasi koneksi pool Sequelize MySQL 8.0 timezone WIB (`db.js`)
* `models/` — 7 model tabel Sequelize sesuai ERD SRS (`User`, `RefreshToken`, `Lapangan`, `SlotJadwal`, `Booking`, `Pembayaran`, `Ulasan`) dan definisi relasi (`index.js`)
* `middlewares/` — Verifikasi JWT (`authMiddleware`), pembatasan peran (`roleMiddleware`), unggah gambar `multer` (`uploadMiddleware`), dan penanganan error global (`errorHandler`)
* `controllers/` — Logika bisnis CRUDS dan transaksi atomik untuk 6 modul (`auth`, `lapangan`, `slot`, `booking`, `pembayaran`, `ulasan`)
* `routes/` — Definisi routing REST API untuk seluruh 6 modul
* `utils/` — Helper respons JSON (`response`), utilitas JWT (`jwt`), validasi tanggal/jam WIB & batas 92 hari serta paginasi (`dateTime`), dan penghapusan berkas lokal (`fileHelper`)
* `seeders/` — Script inisialisasi akun Admin, Pelanggan uji, lapangan, dan slot awal (`seed.js`)
* `.env.example` — Template konfigurasi environment server, MySQL, dan secret JWT
* `server.js` — Entry point server Express dan pendaftaran seluruh rute API

---

## 3. Cara Menjalankan Proyek

### Prasyarat
* Node.js 20 LTS
* MySQL 8.0 (Laragon 6.0)

### Langkah Instalasi
1. **Clone repository dan pasang dependensi:**
   ```bash
   git clone [https://github.com/BimoFr/0189_API_LapanganKu.git](https://github.com/BimoFr/0189_API_LapanganKu.git)
   cd 0189_API_LapanganKu
   npm install
   ```
2. **Konfigurasi environment:**
   Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial MySQL dan secret key JWT:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=lapanganku_db
   JWT_ACCESS_SECRET=isi_secret_access_minimal_32_karakter
   JWT_REFRESH_SECRET=isi_secret_refresh_minimal_32_karakter
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   ```
3. **Buat database MySQL kosong:**
   ```sql
   CREATE DATABASE IF NOT EXISTS lapanganku_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
4. **Sinkronisasi 7 tabel & jalankan seed data awal (termasuk akun Admin):**
   ```bash
   npm run seed
   ```
   Akun bawaan hasil seed:
   * **Admin:** `admin@lapanganku.id` / `Admin12345!`
   * **Pelanggan (uji):** `pelanggan@lapanganku.id` / `Pelanggan123!`
5. **Jalankan server:**
   ```bash
   npm run dev
   ```
   Server berjalan di `http://localhost:3000` (uji cepat: `GET http://localhost:3000/api/health`).

---

## 4. Ringkasan Endpoint API & Status Fitur SRS

| Modul | Endpoint Utama | Cakupan SRS | Status Backend |
| :--- | :--- | :--- | :--- |
| **Autentikasi & Otorisasi** | `POST /api/auth/register`, `/login`, `/refresh`, `/logout` | REQ-1 s.d. REQ-9 | Sudah diuji di Postman |
| **Manajemen Lapangan (CRUDS)** | `GET/POST/PUT/DELETE /api/lapangan`, `GET /api/lapangan/:id` | REQ-10 s.d. REQ-13 | Sudah diuji di Postman |
| **Manajemen Slot Jadwal (CRUDS)** | `GET/POST /api/lapangan/:id/slots`, `PUT/DELETE /api/slots/:id` | REQ-14 s.d. REQ-16 | Sudah diuji di Postman |
| **Booking (CRUDS)** | `POST/GET/PATCH/DELETE /api/bookings`, `PATCH /api/bookings/:id/status` | REQ-17 s.d. REQ-21 | Sudah diuji di Postman |
| **Pembayaran (CRUDS)** | `POST/GET/DELETE /api/pembayaran`, `PATCH /api/pembayaran/:id/verify` | REQ-22 s.d. REQ-26 | Sudah diuji di Postman |
| **Ulasan & Rating (CRUDS)** | `GET /api/lapangan/:id/ulasan`, `POST/PUT/DELETE /api/ulasan` | REQ-27 s.d. REQ-30 | Sudah diuji di Postman |

---

## 5. Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek **LapanganKu API** yang direkonstruksi secara riil berdasarkan riwayat git commit:

🗓️ **Minggu 1 (15 Desember 2026)**

* **Inisialisasi & Setup Lingkungan** (`ce5ad17`, `b671fb6`, `2085a42`, `4eee531`, `5ee5dc6`): Inisialisasi repository, konfigurasi `package.json` beserta dependensi (`express`, `sequelize`, `mysql2`, `bcrypt`, `jsonwebtoken`, `dotenv`, `cors`, `multer`, `nodemon`), aturan `.gitignore`, dan koneksi pool Sequelize MySQL 8.0 (timezone WIB `+07:00`) di `config/db.js`.
* **Pemodelan Database & Seeder (7 Tabel ERD SRS)** (`b5bbf62`, `791dab0`, `3ba154a`, `e40b9ac`, `b8c49f5`, `27346a6`, `7f74459`, `9110783`, `67d43cb`, `d445809`): Implementasi 7 model Sequelize (`users`, `refresh_tokens`, `lapangan`, `slot_jadwal`, `booking`, `pembayaran`, `ulasan`), definisi relasi antar-tabel di `models/index.js`, serta script `seeders/seed.js` untuk akun Admin, Pelanggan uji, data awal lapangan, dan slot jadwal.
* **Fondasi Server, Autentikasi JWT & Otorisasi Berbasis Peran** (`c7f0a30`, `3499abb`, `78c065d`, `540481c`, `2996d9b`, `ef8f06b`, `9e6ad68`, `cab80eb`): Pembuatan helper respons JSON terstandar (`sendSuccess`/`sendError`), utilitas JWT (access token 15 menit & refresh token 7 hari ber-hash SHA-256), `authMiddleware`, `roleMiddleware` (`admin`/`pelanggan`), global `errorHandler`, endpoint `/api/auth/*` (register, login, refresh, logout), dan entry point `server.js`.
* **Utilitas Upload, Manajemen Lapangan & Slot Jadwal (CRUDS)** (`cb469e4`, `55e93b3`, `98e6460`, `747fa98`, `402b032`, `e04d4f7`, `10923fc`, `c924bbf`): Pembuatan helper hapus file & validasi tanggal/jam WIB, middleware unggah `multer` (JPG/PNG maks. 2 MB), CRUDS Lapangan (pencarian, filter jenis, statistik rating, proteksi hapus jika ada booking aktif `409`), serta CRUDS Slot Jadwal (tolak tanggal lampau, anti-overlap `409`, dan proteksi slot berstatus `dipesan`).
* **Manajemen Booking, Pembayaran & Ulasan/Rating (CRUDS)** (`536650d`, `c2e0838`, `bc74be9`, `e5a2031`, `7962391`, `ea05e33`, `8c07993`, `8cd4fad`): Implementasi CRUDS Booking dengan transaksi atomik `SELECT ... FOR UPDATE` (anti-*double booking*), pemulihan slot otomatis saat dibatalkan, CRUDS Pembayaran (`transfer` dengan bukti & `tunai` tanpa bukti, verifikasi/tolak Admin wajib alasan, hapus `menunggu` atomik, unggah ulang bukti ditolak), serta CRUDS Ulasan & moderasi Admin dengan hitung ulang otomatis `AVG(rating)`.
* **Dokumentasi Proyek (`README.md`)** (`5ea433a`): Penambahan dokumentasi arsitektur backend, petunjuk instalasi, ringkasan endpoint SRS, dan pencatatan progres Minggu 1.
* **Hasil Pengujian & Verifikasi:** Seluruh 7 tabel tersinkronisasi melalui `npm run seed` dan seluruh 6 modul endpoint telah diuji di Postman, termasuk validasi input (`400`), proteksi autentikasi (`401`) & peran (`403`), penolakan *double booking* (`409 Conflict` `"Slot sudah dipesan"`), penolakan hapus lapangan dengan booking aktif (`409`), serta sinkronisasi status pembayaran–booking–ulasan.
* **Kendala & Solusi:**
  * *Error `ts(1149)` perbedaan huruf besar/kecil `user.js` vs `User.js` di indeks Git Windows:* Diselesaikan dengan perbaikan penamaan file ke `models/User.js` dan *restart* TS Server VS Code.
  * *Duplikasi deklarasi import `authRoutes` saat pembaruan `server.js`:* Dibersihkan dan seluruh 6 kelompok rute SRS didaftarkan terpusat di `server.js`.

🗓️ **Minggu 2 (27 Desember 2026)**

* **Template Konfigurasi Environment & Penyempurnaan Dokumentasi** (`5216119`, `d626f1f`): Penambahan file `.env.example` untuk memudahkan setup lokal variabel server, database MySQL, dan JWT secret tanpa mengekspos file `.env` asli, serta pembaruan `README.md` dengan bagian struktur folder proyek dan pencatatan progres Minggu 2.

🗓️ **Minggu 3 (28 Desember 2026)**

* **Refaktor Utilitas Waktu WIB & Konstanta Batas Jadwal (`utils/dateTime.js`)** (`e6a4396`): Penambahan konstanta `MAX_SLOT_DAYS_AHEAD` (92 hari) serta helper `getWibNowDate`, `getMaxSlotDateWibString`, dan `getCurrentWibTimeString` untuk menyeragamkan perhitungan tanggal dan jam WIB.
* **Penguatan Validasi Slot Jadwal (`controllers/slotController.js`)** (`107b341`, `c30aa6c`): Pembaruan `validateSlotPayload` agar menolak pembuatan/perubahan slot yang melebihi 92 hari ke depan serta menolak slot hari ini yang `jam_mulai`-nya sudah melewati waktu saat ini (`400 Bad Request`).
* **Penguatan Validasi Waktu Booking (`controllers/bookingController.js`)** (`b90e38d`): Pembaruan transaksi `createBooking` untuk menolak pemesanan slot yang sudah melewati tanggal/jam berlaku hari ini atau melampaui batas maksimal 92 hari ke depan.
* **Hasil Pengujian & Verifikasi:** Seluruh skenario validasi batas waktu pada endpoint slot dan booking telah diuji ulang di Postman (tanggal lampau `400`, jam hari ini yang sudah lewat `400`, tanggal `+93 hari` `400`, serta tanggal hingga `+92 hari` `201 Created`).
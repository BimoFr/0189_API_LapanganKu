const bcrypt = require('bcrypt');
require('dotenv').config();
const {
  sequelize,
  connectDatabase,
  User,
  Lapangan,
  SlotJadwal,
} = require('../models');

function getTomorrowDateString() {
  const now = new Date();
  const wibTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  wibTime.setUTCDate(wibTime.getUTCDate() + 1);
  return wibTime.toISOString().slice(0, 10);
}

async function seed() {
  try {
    await connectDatabase();

    await sequelize.transaction(async (t) => {
      // 1. Akun Admin (dibuat lewat seed data sesuai SRS)
      const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@lapanganku.id';
      const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin12345!';
      const adminHash = await bcrypt.hash(adminPassword, 10);

      await User.findOrCreate({
        where: { email: adminEmail },
        defaults: {
          nama: process.env.SEED_ADMIN_NAMA || 'Admin LapanganKu',
          email: adminEmail,
          no_hp: process.env.SEED_ADMIN_NO_HP || '081234567890',
          password_hash: adminHash,
          role: 'admin',
        },
        transaction: t,
      });

      // 2. Akun Pelanggan sampel untuk pengujian
      const pelangganEmail = 'pelanggan@lapanganku.id';
      const pelangganHash = await bcrypt.hash('Pelanggan123!', 10);

      await User.findOrCreate({
        where: { email: pelangganEmail },
        defaults: {
          nama: 'Budi Santoso',
          email: pelangganEmail,
          no_hp: '081298765432',
          password_hash: pelangganHash,
          role: 'pelanggan',
        },
        transaction: t,
      });

      // 3. Data sampel lapangan & slot jika belum ada
      const totalLapangan = await Lapangan.count({ transaction: t });
      if (totalLapangan === 0) {
        const futsal = await Lapangan.create(
          {
            nama: 'Arena Futsal Garuda',
            jenis: 'futsal',
            lokasi: 'Jl. Ringroad Barat No. 12, Kasihan, Bantul',
            deskripsi: 'Lapangan futsal rumput sintetis standar FIFA dengan pencahayaan LED.',
            fasilitas: 'Parkir Luas, Mushola, Ruang Ganti, Kantin, Wi-Fi',
            harga_per_jam: 120000,
            foto: null,
            status: 'aktif',
          },
          { transaction: t }
        );

        const badminton = await Lapangan.create(
          {
            nama: 'GOR Badminton Merapi',
            jenis: 'badminton',
            lokasi: 'Jl. Brawijaya No. 45, Tamantirto, Yogyakarta',
            deskripsi: 'Lapangan badminton karpet vinyl anti-slip dengan sirkulasi udara baik.',
            fasilitas: 'Parkir, Toilet, Sewa Raket, Kantin',
            harga_per_jam: 60000,
            foto: null,
            status: 'aktif',
          },
          { transaction: t }
        );

        const tomorrow = getTomorrowDateString();
        await SlotJadwal.bulkCreate(
          [
            { lapangan_id: futsal.id, tanggal: tomorrow, jam_mulai: '08:00:00', jam_selesai: '09:00:00', harga: 120000, status: 'tersedia' },
            { lapangan_id: futsal.id, tanggal: tomorrow, jam_mulai: '09:00:00', jam_selesai: '10:00:00', harga: 120000, status: 'tersedia' },
            { lapangan_id: futsal.id, tanggal: tomorrow, jam_mulai: '19:00:00', jam_selesai: '20:00:00', harga: 150000, status: 'tersedia' },
            { lapangan_id: badminton.id, tanggal: tomorrow, jam_mulai: '08:00:00', jam_selesai: '09:00:00', harga: 60000, status: 'tersedia' },
            { lapangan_id: badminton.id, tanggal: tomorrow, jam_mulai: '10:00:00', jam_selesai: '11:00:00', harga: 60000, status: 'tersedia' },
            { lapangan_id: badminton.id, tanggal: tomorrow, jam_mulai: '19:00:00', jam_selesai: '20:00:00', harga: 75000, status: 'tersedia' },
          ],
          { ignoreDuplicates: true, transaction: t }
        );
      }

      console.log('[SEED] Berhasil menjalankan sync & seed awal LapanganKu.');
      console.log(`       Admin     : ${adminEmail} / ${adminPassword}`);
      console.log(`       Pelanggan : ${pelangganEmail} / Pelanggan123!`);
    });
  } catch (error) {
    console.error('[SEED] Gagal menjalankan seed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

seed();
const { sequelize, connectDatabase } = require('../config/db');
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const Lapangan = require('./Lapangan');
const SlotJadwal = require('./SlotJadwal');
const Booking = require('./Booking');
const Pembayaran = require('./Pembayaran');
const Ulasan = require('./Ulasan');

// User 1:N RefreshToken
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refresh_tokens', onDelete: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Lapangan 1:N SlotJadwal
Lapangan.hasMany(SlotJadwal, { foreignKey: 'lapangan_id', as: 'slots', onDelete: 'CASCADE' });
SlotJadwal.belongsTo(Lapangan, { foreignKey: 'lapangan_id', as: 'lapangan' });

// User 1:N Booking
User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings', onDelete: 'CASCADE' });
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// SlotJadwal 1:N Booking
SlotJadwal.hasMany(Booking, { foreignKey: 'slot_id', as: 'bookings', onDelete: 'CASCADE' });
Booking.belongsTo(SlotJadwal, { foreignKey: 'slot_id', as: 'slot' });

// Booking 1:1 Pembayaran
Booking.hasOne(Pembayaran, { foreignKey: 'booking_id', as: 'pembayaran', onDelete: 'CASCADE' });
Pembayaran.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

// User 1:N Ulasan
User.hasMany(Ulasan, { foreignKey: 'user_id', as: 'ulasan', onDelete: 'CASCADE' });
Ulasan.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Lapangan 1:N Ulasan
Lapangan.hasMany(Ulasan, { foreignKey: 'lapangan_id', as: 'ulasan', onDelete: 'CASCADE' });
Ulasan.belongsTo(Lapangan, { foreignKey: 'lapangan_id', as: 'lapangan' });

// Booking 1:0..1 Ulasan
Booking.hasOne(Ulasan, { foreignKey: 'booking_id', as: 'ulasan', onDelete: 'CASCADE' });
Ulasan.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

module.exports = {
  sequelize,
  connectDatabase,
  User,
  RefreshToken,
  Lapangan,
  SlotJadwal,
  Booking,
  Pembayaran,
  Ulasan,
};
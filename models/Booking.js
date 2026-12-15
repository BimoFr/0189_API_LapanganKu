const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Booking = sequelize.define(
  'Booking',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    kode_booking: {
      type: DataTypes.STRING(25),
      allowNull: false,
      unique: 'uq_booking_kode',
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    slot_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    catatan: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    total_harga: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    status: {
      type: DataTypes.ENUM(
        'menunggu_pembayaran',
        'menunggu_verifikasi',
        'dikonfirmasi',
        'selesai',
        'dibatalkan'
      ),
      allowNull: false,
      defaultValue: 'menunggu_pembayaran',
    },
  },
  {
    tableName: 'booking',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { name: 'idx_booking_user_id', fields: ['user_id'] },
      { name: 'idx_booking_slot_id', fields: ['slot_id'] },
      { name: 'idx_booking_status', fields: ['status'] },
    ],
  }
);

module.exports = Booking;
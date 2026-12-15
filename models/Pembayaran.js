const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Pembayaran = sequelize.define(
  'Pembayaran',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    booking_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: 'uq_pembayaran_booking',
    },
    metode: {
      type: DataTypes.ENUM('transfer', 'tunai'),
      allowNull: false,
    },
    jumlah: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    bukti_transfer: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('menunggu', 'terverifikasi', 'ditolak'),
      allowNull: false,
      defaultValue: 'menunggu',
    },
    catatan_admin: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: 'pembayaran',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Pembayaran;
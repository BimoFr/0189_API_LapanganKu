const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Lapangan = sequelize.define(
  'Lapangan',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nama: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    jenis: {
      type: DataTypes.ENUM('futsal', 'badminton'),
      allowNull: false,
    },
    lokasi: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    fasilitas: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    harga_per_jam: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    foto: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('aktif', 'nonaktif'),
      allowNull: false,
      defaultValue: 'aktif',
    },
  },
  {
    tableName: 'lapangan',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Lapangan;
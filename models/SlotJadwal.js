const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const SlotJadwal = sequelize.define(
  'SlotJadwal',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    lapangan_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tanggal: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    jam_mulai: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    jam_selesai: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    harga: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    status: {
      type: DataTypes.ENUM('tersedia', 'dipesan', 'ditutup'),
      allowNull: false,
      defaultValue: 'tersedia',
    },
  },
  {
    tableName: 'slot_jadwal',
    timestamps: false,
    indexes: [
      {
        name: 'uq_slot_lapangan_tanggal_mulai',
        unique: true,
        fields: ['lapangan_id', 'tanggal', 'jam_mulai'],
      },
      {
        name: 'idx_slot_lapangan_tanggal',
        fields: ['lapangan_id', 'tanggal'],
      },
    ],
  }
);

module.exports = SlotJadwal;
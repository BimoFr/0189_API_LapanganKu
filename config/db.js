const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'lapanganku_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    timezone: '+07:00',
    dialectOptions: {
      dateStrings: true,
      typeCast: true,
    },
    logging: false,
    define: {
      freezeTableName: true,
      underscored: true,
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

async function connectDatabase() {
  await sequelize.authenticate();
  console.log(`[DB] Terhubung ke MySQL via Sequelize (${process.env.DB_NAME || 'lapanganku_db'})`);
  // Sinkronisasi tanpa alter:true agar tidak memicu error duplikat index (ER_TOO_MANY_KEYS) di MySQL
  await sequelize.sync();
  console.log('[DB] Seluruh tabel Sequelize tersinkronisasi.');
}

module.exports = {
  sequelize,
  connectDatabase,
};
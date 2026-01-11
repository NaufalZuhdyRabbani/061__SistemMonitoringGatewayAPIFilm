const mysql = require("mysql2");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: parseInt(process.env.DB_PORT) || 3309,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "Keluarga123",
  database: process.env.DB_NAME || "db_nonton_film",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const db = pool.promise();

// Fungsi cek koneksi
db.getConnection()
  .then((conn) => {
    console.log("✅ DATABASE TERHUBUNG (MySQL Workbench)");
    conn.release();
  })
  .catch((err) => {
    console.error("❌ KONEKSI GAGAL:", err.message);
  });

module.exports = db;

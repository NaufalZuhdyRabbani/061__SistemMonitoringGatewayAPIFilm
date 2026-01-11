const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");

// Sesuaikan konfigurasi database kamu
const dbConfig = {
  host: "localhost",
  user: "root",
  port: 3308,
  password: "asddsaawas123",
  database: "db_nonton_film", // Ganti sesuai nama database kamu
};

async function createAdmin() {
  const connection = await mysql.createConnection(dbConfig);

  // DATA ADMIN BARU
  const username = "admin";
  const passwordPlain = "123"; // Password yang akan kamu pakai login
  const role = "admin";

  try {
    console.log("Sedang mengenkripsi password...");
    // Hash password dengan salt round 10
    const hashedPassword = await bcrypt.hash(passwordPlain, 10);

    const query =
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)";
    await connection.execute(query, [username, hashedPassword, role]);

    console.log("-----------------------------------");
    console.log("✅ Admin berhasil dibuat!");
    console.log(`Username: ${username}`);
    console.log(`Password: ${passwordPlain}`);
    console.log("-----------------------------------");
    console.log("Password sudah tersimpan di DB dalam bentuk hash aman.");
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      console.error("❌ Error: Username sudah terdaftar!");
    } else {
      console.error("❌ Terjadi kesalahan:", error.message);
    }
  } finally {
    await connection.end();
  }
}

createAdmin();

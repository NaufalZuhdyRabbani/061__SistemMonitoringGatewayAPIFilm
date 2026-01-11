const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// --- Rute Halaman (Render View) ---

// Menampilkan halaman login
router.get("/login", authController.getLogin);

// Menampilkan halaman register
router.get("/register", authController.getRegister);

// --- Rute Aksi (Logika Backend) ---

// Proses Login: Membuat Token JWT & Simpan di Cookie
router.post("/login", authController.postLogin);

// Proses Register: Simpan User Baru ke Database
router.post("/register", authController.postRegister);

// Proses Logout: Menghapus Cookie Token
router.get("/logout", authController.logout);

module.exports = router;

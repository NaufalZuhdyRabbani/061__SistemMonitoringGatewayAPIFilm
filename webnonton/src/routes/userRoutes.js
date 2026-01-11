const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// Import middleware autentikasi untuk mengecek JWT di Cookie
const { isAuthenticated } = require("../middleware/authMiddleware");

// TAMBAHAN: Import middleware API untuk akses public via header x-api-key
const { verifyApiKey } = require("../middleware/apiMiddleware");

/**
 * 1. API PUBLIC (Akses via Header x-api-key)
 * Rute ini bisa diakses tanpa login browser, cukup kirim x-api-key di header.
 * Log aktivitas akan tercatat otomatis di api_logs via middleware.
 */
router.get("/api/movies", verifyApiKey, userController.getDashboard);

/**
 * 2. AKSES DASHBOARD (Akses via Session/Cookie Browser)
 * Semua rute di bawah ini memerlukan login di browser.
 * Middleware isAuthenticated akan mengisi req.user dengan data dari token.
 */
router.use(isAuthenticated);

// --- Rute Dashboard User ---

// Halaman utama Dashboard User (Menampilkan Katalog Film & API Key)
// Diakses melalui URL: /user/dashboard (sesuai setting di app.js)
router.get("/dashboard", userController.getDashboard);

// --- Rute Aksi User ---

// Proses Generate atau Reset API Key Nonton (MOV-xxxx)
// Diakses via AJAX/Fetch dari halaman dashboard
router.post("/generate-key", userController.generateApiKey);

module.exports = router;

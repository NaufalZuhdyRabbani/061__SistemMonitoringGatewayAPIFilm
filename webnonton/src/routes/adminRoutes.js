const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const isAdmin = require("../middleware/adminMiddleware");

// Gunakan middleware cek admin untuk semua rute di bawah ini
router.use(isAdmin);

// --- 1. Rute Dashboard Monitoring (Render HTML) ---
router.get("/", adminController.getDashboard);

// --- 2. Rute API Statistik (Untuk Fetch Dashboard agar Role Admin tidak terhitung) ---
// Tambahkan rute ini agar JavaScript di index.ejs bisa mengambil data yang sudah di-filter
router.get("/stats", adminController.getStatsAPI);

// --- 3. Rute Manajemen Film ---

// Halaman Tabel Film (Render HTML)
router.get("/movies", adminController.getMovies);

// API Tambah Film Baru (POST)
// Ubah dari "/movies" menjadi "/movies/add" agar sesuai dengan script HTML
router.post("/movies/add", adminController.createMovie);

// API Update Film (POST)
router.post("/movies/update/:id", adminController.updateMovie);

// API Hapus Film
router.get("/movies/delete/:id", adminController.deleteMovie);
// --- 4. Rute Manajemen Pengguna (User Management) ---

// Halaman Tabel Pengguna (Render HTML)
router.get("/users", adminController.getUsersPage);

// API List Pengguna (Ambil Data JSON)
router.get("/api/users", adminController.getUsersAPI);

// API Tambah Pengguna Baru
router.post("/users/add", adminController.createUser);

// API Update Pengguna
router.post("/users/update/:id", adminController.updateUser);

// API Hapus Pengguna
router.get("/users/delete/:id", adminController.deleteUser);

module.exports = router;

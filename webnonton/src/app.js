require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const path = require("path");
const db = require("./config/db");
const http = require("http");
const { Server } = require("socket.io");

// Import Middleware
const { verifyApiKey } = require("./middleware/apiMiddleware");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Share socketio ke middleware agar bisa kirim data real-time via req.app.get("socketio")
app.set("socketio", io);

// View Engine (EJS untuk file .html)
app.engine("html", require("ejs").renderFile);
app.set("view engine", "html");
app.set("views", path.join(__dirname, "views"));

// Middleware Standar
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Konfigurasi Session
app.use(
  session({
    secret: process.env.JWT_SECRET || "secret-key-anda",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
  })
);

// ==========================================
// 1. API INTERNAL (Digunakan oleh Frontend/UI)
// ==========================================

// Mengambil data session user (untuk cek login di frontend)
app.get("/api/user-session", (req, res) => {
  if (req.session.loggedIn) {
    res.json({ loggedIn: true, user: req.session.user });
  } else {
    res.json({ loggedIn: false });
  }
});

// Alias untuk Statistik Admin agar sinkron dengan Dashboard HTML
// Karena dashboard HTML Anda memanggil /api/admin/stats
app.get("/api/admin/stats", async (req, res) => {
  try {
    const [uCount] = await db.query(
      "SELECT COUNT(*) as total FROM users WHERE role = 'user'"
    );
    const [mCount] = await db.query("SELECT COUNT(*) as total FROM movies");
    const [lCount] = await db.query("SELECT COUNT(*) as total FROM api_logs");

    res.json({
      totalUsers: uCount[0].total,
      totalMovies: mCount[0].total,
      apiHits: lCount[0].total || 0,
    });
  } catch (error) {
    res.status(500).json({ error: "Gagal ambil statistik" });
  }
});

// API Log untuk tabel monitoring admin
app.get("/api/admin/logs", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT api_logs.*, users.username 
      FROM api_logs 
      LEFT JOIN users ON api_logs.user_id = users.id 
      ORDER BY api_logs.created_at DESC 
      LIMIT 15
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Gagal mengambil log" });
  }
});

// Ambil data film (Catalog Dashboard User)
app.get("/api/movies", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM movies ORDER BY id DESC");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Gagal ambil data film" });
  }
});

// ==========================================
// 2. OPEN API V1 (Untuk Developer / Playground)
// ==========================================
//api publik
app.get("/api/v1/public/movies", verifyApiKey, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT title, category, poster_url, video_url FROM movies ORDER BY id DESC"
    );
    res.json({
      success: true,
      status: "Verified",
      accessed_by: req.apiUser.username,
      total_data: rows.length,
      movies: rows,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ==========================================
// 3. ROUTE HALAMAN & MODULAR
// ==========================================

app.get("/", (req, res) => res.render("index"));

// Menggunakan Router Modular dari file yang Anda kirim
app.use("/auth", require("./routes/authRoutes"));
app.use("/admin", require("./routes/adminRoutes"));
app.use("/user", require("./routes/userRoutes"));

// 404 Handler
app.use((req, res) => {
  res.status(404).send("Halaman tidak ditemukan.");
});

// ==========================================
// 4. SERVER START
// ==========================================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ DATABASE TERHUBUNG`);
  console.log(`🚀 Server Berjalan di http://localhost:${PORT}`);
});

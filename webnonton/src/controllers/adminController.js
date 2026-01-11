const db = require("../config/db");
const bcrypt = require("bcryptjs");

// 1. Dashboard Monitoring (Render Halaman)
exports.getDashboard = async (req, res) => {
  try {
    const [userCount] = await db.query(
      "SELECT COUNT(*) as total FROM users WHERE role = 'user'"
    );
    const [movieCount] = await db.query("SELECT COUNT(*) as total FROM movies");

    res.render("admin/index", {
      stats: {
        users: userCount[0].total,
        templates: movieCount[0].total,
      },
      user: req.session.user || { username: "Admin" },
    });
  } catch (e) {
    console.error(e);
    res.status(500).send("Error Dashboard: " + e.message);
  }
};

// 2. API Statistik
exports.getStatsAPI = async (req, res) => {
  try {
    const [userCount] = await db.query(
      "SELECT COUNT(*) as total FROM users WHERE role = 'user'"
    );
    const [movieCount] = await db.query("SELECT COUNT(*) as total FROM movies");
    res.json({
      totalUsers: userCount[0].total,
      totalMovies: movieCount[0].total,
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// 3. List Movies (Halaman Tabel)
exports.getMovies = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM movies ORDER BY id DESC");
    res.render("admin/movies", {
      movies: rows,
      user: req.session.user || { username: "Admin" },
    });
  } catch (e) {
    res.status(500).send("Error Get Movies: " + e.message);
  }
};

// 4. CRUD Movies (Create, Update, Delete)
exports.createMovie = async (req, res) => {
  try {
    const { title, category, poster_url, video_url } = req.body;
    await db.query(
      "INSERT INTO movies (title, category, poster_url, video_url) VALUES (?, ?, ?, ?)",
      [title, category, poster_url, video_url]
    );
    res.json({ success: true, message: "Movie created" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.updateMovie = async (req, res) => {
  try {
    const { title, category, poster_url, video_url } = req.body;
    await db.query(
      "UPDATE movies SET title=?, category=?, poster_url=?, video_url=? WHERE id=?",
      [title, category, poster_url, video_url, req.params.id]
    );
    res.json({ success: true, message: "Movie updated" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.deleteMovie = async (req, res) => {
  try {
    await db.query("DELETE FROM movies WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Movie deleted" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ==========================================
// MANAGEMENT PENGGUNA (SINKRON TANPA EMAIL)
// ==========================================

exports.getUsersPage = async (req, res) => {
  res.render("admin/users", {
    user: req.session.user || { username: "Admin" },
  });
};

// API: Get All Users (Email dihapus agar tidak error jika kolom tidak ada)
exports.getUsersAPI = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, username, role, api_key FROM users ORDER BY id DESC"
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// API: Create User
exports.createUser = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const apiKey = "mov_" + Math.random().toString(36).substring(2, 15);

    await db.query(
      "INSERT INTO users (username, password, role, api_key) VALUES (?, ?, ?, ?)",
      [username, hashedPassword, role, apiKey]
    );
    res.json({ success: true, message: "User created" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// API: Update User (Email dihapus dari query)
exports.updateUser = async (req, res) => {
  try {
    const { username, role } = req.body;
    const { id } = req.params;
    await db.query("UPDATE users SET username = ?, role = ? WHERE id = ?", [
      username,
      role,
      id,
    ]);
    res.json({ success: true, message: "User updated" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// API: Delete User
exports.deleteUser = async (req, res) => {
  try {
    await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "User deleted" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

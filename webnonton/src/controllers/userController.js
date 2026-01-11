const db = require("../config/db");
const { v4: uuidv4 } = require("uuid");

exports.getDashboard = async (req, res) => {
  try {
    // Ambil ID dari req.user (JWT), req.apiUser (API Middleware), atau req.session (Session)
    // Ini mencegah error 'undefined' saat diakses dari jalur yang berbeda
    const user = req.user || req.apiUser || req.session.user;

    if (!user || !user.id) {
      console.error("Dashboard Error: User data not found in request");
      return res.redirect("/auth/login");
    }

    const userId = user.id;

    // 1. Ambil data user terbaru
    const [userRows] = await db.query(
      "SELECT id, username, api_key, role FROM users WHERE id = ?",
      [userId]
    );

    if (userRows.length === 0) return res.redirect("/auth/login");

    // 2. Ambil data film
    const [movieRows] = await db.query("SELECT * FROM movies ORDER BY id DESC");
    
//untuk handel api publik
    // 3. Deteksi apakah request datang dari API (header x-api-key) atau Browser
    if (req.headers["x-api-key"]) {
      // Jika dari API (Playground/Postman), kirim JSON
      return res.json({
        success: true,
        user: userRows[0],
        movies: movieRows,
      });
    }

    // 4. Jika dari Browser, render halaman HTML
    res.render("user/dashboard", {
      user: userRows[0],
      movies: movieRows,
    });
  } catch (error) {
    console.error("Dashboard Controller Error:", error);
    res.status(500).send("Gagal memuat dashboard");
  }
};
// 2. Fungsi untuk proses Generate API Key Nonton (via AJAX/Fetch)
exports.generateApiKey = async (req, res) => {
  const userId = req.user.id;

  try {
    // Generate Key unik dengan prefix 'mov_' (Movie Access)
    const newKey = `mov_${uuidv4().replace(/-/g, "").substring(0, 20)}`;

    // Update API Key di database berdasarkan ID user
    await db.query("UPDATE users SET api_key = ? WHERE id = ?", [
      newKey,
      userId,
    ]);

    // Kirim respons JSON balik ke frontend
    res.json({
      success: true,
      apiKey: newKey,
      message: "API Key Nonton berhasil diperbarui!",
    });
  } catch (error) {
    console.error("Generate Key Error:", error);
    res.status(500).json({ error: "Gagal membuat API Key baru" });
  }
};

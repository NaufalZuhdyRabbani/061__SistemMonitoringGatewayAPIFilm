const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// --- FUNGSI LOGIN ---
exports.postLogin = async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [
      username,
    ]);

    if (rows.length === 0) {
      return res.redirect("/auth/login?error=user_not_found");
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      // 1. Buat Token JWT
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      // 2. Simpan Token di Cookie
      res.cookie("token", token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
      });

      // 3. Simpan data ke session (PENTING untuk redirect dashboard)
      req.session.loggedIn = true;
      req.session.user = {
        id: user.id,
        username: user.username,
        role: user.role,
      };

      // 4. Redirect Berdasarkan Role
      if (user.role === "admin") {
        console.log(`🎬 Admin Login: ${user.username}`);
        return res.redirect("/admin");
      } else {
        console.log(`🍿 User Login: ${user.username}`);
        // UBAH DARI "/" MENJADI "/user/dashboard"
        return res.redirect("/user/dashboard");
      }
    } else {
      return res.redirect("/auth/login?error=wrong_password");
    }
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).send("Kesalahan Server");
  }
};

// --- FUNGSI REGISTER ---
exports.postRegister = async (req, res) => {
  const { username, password } = req.body;
  try {
    const [existingUser] = await db.query(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );

    if (existingUser.length > 0) {
      return res.send(
        "<script>alert('Username sudah digunakan!'); window.history.back();</script>"
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const generatedApiKey =
      "MOV-" + Math.random().toString(36).substring(2, 10).toUpperCase();

    await db.query(
      "INSERT INTO users (username, password, role, api_key) VALUES (?, ?, 'user', ?)",
      [username, hashedPassword, generatedApiKey]
    );

    res.redirect("/auth/login?status=registered");
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).send("Gagal daftar.");
  }
};

exports.logout = (req, res) => {
  req.session.destroy(); // Hapus session
  res.clearCookie("token");
  res.redirect("/auth/login");
};

exports.getLogin = (req, res) => res.render("auth/login");
exports.getRegister = (req, res) => res.render("auth/register");

const jwt = require("jsonwebtoken");

// Pelindung halaman Dashboard (Cek Login)
exports.isAuthenticated = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.redirect("/login");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Berisi id, role, username
    next();
  } catch (err) {
    res.clearCookie("token");
    return res.redirect("/login");
  }
};

// Pelindung halaman Admin (Cek Role)
exports.isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).send("Akses Ditolak: Anda bukan Admin!");
  }
  next();
};

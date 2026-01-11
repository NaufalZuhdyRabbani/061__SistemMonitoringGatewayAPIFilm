module.exports = (req, res, next) => {
  // Mengecek apakah ada user di session dan apakah rolenya admin
  if (req.session.user && req.session.user.role === "admin") {
    next();
  } else {
    // Jika bukan admin, tendang balik ke login atau beri pesan error
    res.status(403).send("Akses Ditolak: Halaman ini khusus Admin.");
  }
};

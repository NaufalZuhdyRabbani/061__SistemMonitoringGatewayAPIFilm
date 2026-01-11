const db = require("../config/db");

exports.verifyApiKey = async (req, res, next) => {
  const apiKey = req.headers["x-api-key"];
  const start = Date.now(); // Start timer untuk latency

  if (!apiKey) {
    return res.status(401).json({
      success: false,
      error: "API Key tidak disertakan! Kirim melalui header 'x-api-key'",
    });
  }

  try {
    const [rows] = await db.query("SELECT * FROM users WHERE api_key = ?", [
      apiKey,
    ]);

    if (rows.length === 0) {
      return res.status(403).json({
        success: false,
        error: "API Key tidak valid!",
      });
    }

    const user = rows[0];
    req.apiUser = user;

    // Callback setelah response selesai dikirim ke user
    res.on("finish", async () => {
      const duration = Date.now() - start;

      try {
        // 1. Simpan ke Database
        await db.query(
          "INSERT INTO api_logs (user_id, endpoint, method, status, latency) VALUES (?, ?, ?, ?, ?)",
          [user.id, req.originalUrl, req.method, res.statusCode, duration]
        );

        // 2. Broadcast ke Dashboard Admin via Socket.io
        const io = req.app.get("socketio");
        if (io) {
          io.emit("new-api-request", {
            user: user.username,
            endpoint: req.originalUrl,
            method: req.method,
            status: res.statusCode,
            latency: duration + "ms",
            time: new Date().toLocaleTimeString(),
          });
        }
      } catch (logErr) {
        console.error("Gagal mencatat log API:", logErr);
      }
    });

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Database Error" });
  }
};

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

function getConnection() {
  return mysql.createConnection({
    host: "db",
    user: "root",
    password: "root",
    database: "appdb"
  });
}

app.get("/api/health", (req, res) => {
  res.json({ status: "Backend is running" });
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const db = getConnection();

  db.connect((err) => {
    if (err) {
      console.error("Database connection failed:", err);
      return res.status(500).json({
        success: false,
        message: "Database connection failed"
      });
    }

    const sql = "SELECT * FROM users WHERE username = ? AND password = ?";

    db.query(sql, [username, password], (err, result) => {
      db.end();

      if (err) {
        console.error("Query error:", err);
        return res.status(500).json({
          success: false,
          message: "Server error"
        });
      }

      if (result.length > 0) {
        return res.json({
          success: true,
          message: "Login successful",
          user: result[0].username
        });
      } else {
        return res.status(401).json({
          success: false,
          message: "Invalid username or password"
        });
      }
    });
  });
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});

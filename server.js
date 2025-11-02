const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();
const PORT = 3000;

// ✅ MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "nodeuser",
  password: "123",
  database: "chat_app",
});

db.connect((err) => {
  if (err) throw err;
  console.log("✅ MySQL connected");
});

// ✅ Middleware
app.use(express.json());
app.use(express.static(__dirname));
app.use(express.urlencoded({ extended: true }));

// ✅ Serve main page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ✅ Get messages
app.get("/messages", (req, res) => {
  db.query("SELECT * FROM messages ORDER BY created_at DESC", (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});

// ✅ Post new message
app.post("/messages", (req, res) => {
  const { username, message } = req.body;
  if (!username || !message)
    return res.status(400).json({ error: "Missing username or message" });

  // ✅ CLEAR CHAT if the message is "1111"
  if (message === "1111") {
    db.query("DELETE FROM messages", (err) => {
      if (err) throw err;
      return res.json({ success: true, cleared: true });
    });
    return; // Stop here
  }

  // ✅ Otherwise insert message
  db.query(
    "INSERT INTO messages (username, message) VALUES (?, ?)",
    [username, message],
    (err) => {
      if (err) throw err;
      res.json({ success: true });
    }
  );
});


// ✅ Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

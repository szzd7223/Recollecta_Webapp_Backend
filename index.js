const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Database setup
const db = new sqlite3.Database("./links.db", (err) => {
  if (err) console.error("Error opening DB", err.message);
  else console.log("Connected to SQLite");
});

// Create table if not exists
db.run(`
  CREATE TABLE IF NOT EXISTS links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    title TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Routes
// 1. Add a new link
app.post("/links", (req, res) => {
  const { url, title, description } = req.body;
  db.run(
    "INSERT INTO links (url, title, description) VALUES (?, ?, ?)",
    [url, title, description],
    function (err) {
      if (err) res.status(500).json({ error: err.message });
      else res.json({ id: this.lastID, url, title, description });
    }
  );
});

// 2. Get all links
app.get("/links", (req, res) => {
  db.all("SELECT * FROM links ORDER BY created_at DESC", [], (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

// 3. Delete a link
app.delete("/links/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM links WHERE id = ?", id, function (err) {
    if (err) res.status(500).json({ error: err.message });
    else res.json({ deleted: this.changes });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

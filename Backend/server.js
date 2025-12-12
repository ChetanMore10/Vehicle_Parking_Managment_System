const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// Add vehicle
app.post("/api/vehicles", (req, res) => {
  const { number, type, owner, slot, entryTime } = req.body;
  const sql = "INSERT INTO vehicles (number, type, owner, slot, entryTime) VALUES (?, ?, ?, ?, ?)";
  db.query(sql, [number, type, owner, slot, entryTime], (err, result) => {
    if (err) throw err;
    res.send({ message: "Vehicle added!", id: result.insertId });
  });
});

// Get all vehicles
app.get("/api/vehicles", (req, res) => {
  db.query("SELECT * FROM vehicles", (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});

// Remove vehicle
app.delete("/api/vehicles/:id", (req, res) => {
  db.query("DELETE FROM vehicles WHERE id=?", [req.params.id], (err) => {
    if (err) throw err;
    res.send({ message: "Vehicle removed" });
  });
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));


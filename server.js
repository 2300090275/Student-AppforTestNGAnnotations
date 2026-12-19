const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "student_db"
});

app.use(express.static(path.join(__dirname, "public")));

// Dropdown options
app.get("/api/filters", async (req, res) => {
  try {
    const [depts] = await pool.query("SELECT DISTINCT dept FROM students ORDER BY dept");
    const [years] = await pool.query("SELECT DISTINCT year FROM students ORDER BY year");
    res.json({ depts: depts.map(r => r.dept), years: years.map(r => r.year) });
  } catch (e) {
    res.status(500).json({ error: "Database error" });
  }
});

// Search: returns data only when a search or filter is given
app.get("/api/students", async (req, res) => {
  const q = (req.query.q || "").trim();
  const dept = req.query.dept || "";
  const year = req.query.year || "";
  if (!q && !dept && !year) return res.json([]);

  let sql = "SELECT name, roll, dept, year, email FROM students WHERE 1=1";
  const params = [];
  if (q) { sql += " AND (name LIKE ? OR roll LIKE ?)"; params.push(`%${q}%`, `%${q}%`); }
  if (dept) { sql += " AND dept = ?"; params.push(dept); }
  if (year) { sql += " AND year = ?"; params.push(year); }

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: "Database error" });
  }
});

app.listen(3000, () => console.log("Open http://localhost:3000"));
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : true
}));
app.use(express.json());

app.get("/", (_req, res) => res.json({ message: "Student Management API is running" }));

app.get("/api/students/stats", async (_req, res) => {
  try {
    const [totalRows] = await pool.query("SELECT COUNT(*) AS total FROM students");
    const [deptRows] = await pool.query(
      "SELECT department AS name, COUNT(*) AS value FROM students GROUP BY department ORDER BY value DESC"
    );
    res.json({ total: totalRows[0].total, departments: deptRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load dashboard statistics" });
  }
});

app.get("/api/students", async (req, res) => {
  try {
    const search = `%${String(req.query.search || "").trim()}%`;
    const [rows] = await pool.query(
      `SELECT id, name, student_code AS register_no,email, department, course, year, created_at
       FROM students
       WHERE name LIKE ? OR student_code LIKE ? OR department LIKE ? OR course LIKE ?
       ORDER BY id DESC`,
      [search, search, search, search]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load students" });
  }
});

app.post("/api/students", async (req, res) => {
  const { name, register_no, email, department, course, year } = req.body;
  if (![name, register_no, email, department, course, year].every(v => String(v ?? "").trim())) {
    return res.status(400).json({ message: "Please fill in all fields" });
  }
  try {
    const [result] = await pool.query(
      `INSERT INTO students (name, student_code, email, department, course, year)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name.trim(), register_no.trim(), email.trim(), department.trim(), course.trim(), Number(year)]
    );
    const [rows] = await pool.query(
  "SELECT id, name, student_code AS register_no, email, department, year, course, created_at FROM students WHERE id = ?",
  [result.insertId]
);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Register number already exists" });
    console.error(err);
    res.status(500).json({ message: "Could not save student" });
  }
});

app.put("/api/students/:id", async (req, res) => {
  const { name, register_no, email, department, course, year } = req.body;
  if (![name, register_no, email, department, course, year].every(v => String(v ?? "").trim())) {
    return res.status(400).json({ message: "Please fill in all fields" });
  }
  try {
    const [result] = await pool.query(
      `UPDATE students SET name=?, student_code=?, email=?, department=?, course=?, year=? WHERE id=?`,
      [name.trim(), register_no.trim(), email.trim(), department.trim(), course.trim(), Number(year), req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Student not found" });
    const [rows] = await pool.query(
  "SELECT id, name, student_code AS register_no, email, department, year, course, created_at FROM students WHERE id = ?",
  [req.params.id]
);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Register number already exists" });
    console.error(err);
    res.status(500).json({ message: "Could not update student" });
  }
});

app.delete("/api/students/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM students WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not delete student" });
  }
});

const PORT = process.env.PORT || 5000;
pool.getConnection()
  .then(connection => {
    console.log("MySQL Database Connected Successfully");
    connection.release();
  })
  .catch(error => {
    console.error("MySQL Connection Error:", error.message);
  });
app.listen(PORT, () => console.log(`API running on port ${PORT}`));

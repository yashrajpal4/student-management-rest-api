require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const port = Number(process.env.PORT || 3000);
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'campusly',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
});

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const fields = ['name', 'email', 'course', 'year', 'joined', 'status'];
function validateStudent(body) {
  const errors = {};
  if (!body || typeof body !== 'object') return { form: 'A JSON object is required.' };
  if (!body.name || !body.name.trim()) errors.name = 'Name is required.';
  else if (body.name.trim().length > 120) errors.name = 'Name must be 120 characters or fewer.';
  if (!/^\S+@\S+\.\S+$/.test(body.email || '')) errors.email = 'A valid email is required.';
  if (!body.course) errors.course = 'Course is required.';
  if (!['1st year', '2nd year', '3rd year', '4th year'].includes(body.year)) errors.year = 'Year is invalid.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.joined || '') || Number.isNaN(Date.parse(`${body.joined}T00:00:00`))) errors.joined = 'Join date must be a valid YYYY-MM-DD date.';
  if (!['Active', 'On leave'].includes(body.status)) errors.status = 'Status is invalid.';
  return errors;
}

app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch (error) { res.status(503).json({ status: 'error', database: 'unavailable', message: error.message }); }
});

app.get('/api/students', async (req, res, next) => {
  try {
    const { q, course, status } = req.query;
    const conditions = []; const values = [];
    if (q) { conditions.push('(name LIKE ? OR email LIKE ? OR course LIKE ?)'); values.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    if (course) { conditions.push('course = ?'); values.push(course); }
    if (status) { conditions.push('status = ?'); values.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(`SELECT id, name, email, course, year, DATE_FORMAT(joined, '%Y-%m-%d') AS joined, status FROM students ${where} ORDER BY id DESC`, values);
    res.json(rows);
  } catch (error) { next(error); }
});

app.get('/api/students/:id', async (req, res, next) => {
  try { const [rows] = await pool.query('SELECT id, name, email, course, year, DATE_FORMAT(joined, \'%Y-%m-%d\') AS joined, status FROM students WHERE id = ?', [req.params.id]); if (!rows[0]) return res.status(404).json({ error: 'Student not found.' }); res.json(rows[0]); }
  catch (error) { next(error); }
});

app.post('/api/students', async (req, res, next) => {
  const errors = validateStudent(req.body); if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', fields: errors });
  try { const [result] = await pool.query('INSERT INTO students (name, email, course, year, joined, status) VALUES (?, ?, ?, ?, ?, ?)', fields.map((field) => req.body[field])); const [rows] = await pool.query('SELECT id, name, email, course, year, DATE_FORMAT(joined, \'%Y-%m-%d\') AS joined, status FROM students WHERE id = ?', [result.insertId]); res.status(201).json(rows[0]); }
  catch (error) { if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'A student with this email already exists.' }); next(error); }
});

app.put('/api/students/:id', async (req, res, next) => {
  const errors = validateStudent(req.body); if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', fields: errors });
  try { const [result] = await pool.query('UPDATE students SET name=?, email=?, course=?, year=?, joined=?, status=? WHERE id=?', [...fields.map((field) => req.body[field]), req.params.id]); if (!result.affectedRows) return res.status(404).json({ error: 'Student not found.' }); const [rows] = await pool.query('SELECT id, name, email, course, year, DATE_FORMAT(joined, \'%Y-%m-%d\') AS joined, status FROM students WHERE id = ?', [req.params.id]); res.json(rows[0]); }
  catch (error) { if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'A student with this email already exists.' }); next(error); }
});

app.delete('/api/students/:id', async (req, res, next) => {
  try { const [result] = await pool.query('DELETE FROM students WHERE id = ?', [req.params.id]); if (!result.affectedRows) return res.status(404).json({ error: 'Student not found.' }); res.status(204).send(); }
  catch (error) { next(error); }
});

app.use((_error, _req, res, _next) => res.status(500).json({ error: 'Internal server error.' }));
app.listen(port, () => console.log(`Campusly API listening on http://localhost:${port}`));

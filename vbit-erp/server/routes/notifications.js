const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/', verifyToken, async (req, res) => {
  const { role, id } = req.user;
  try {
    const [rows] = await db.query(
      `SELECT * FROM notifications 
       WHERE target_role = 'all' 
          OR target_role = ? 
          OR target_user_id = ?
       ORDER BY created_at DESC 
       LIMIT 20`,
      [role, id]
    );
    res.json(rows);
  } catch (e) { 
    res.status(500).json({ message: 'Error fetching notifications.' }); 
  }
});
router.post('/', verifyToken, isAdmin, async (req, res) => {
  const { title, message, type, target_role } = req.body;
  try {
    await db.query(
      'INSERT INTO notifications (title, message, type, target_role, created_by) VALUES (?,?,?,?,?)',
      [title, message, type || 'info', target_role || 'all', req.user.id]
    );
    res.status(201).json({ message: 'Notification sent!' });
  } catch (e) { res.status(500).json({ message: 'Error creating notification.' }); }
});

router.get('/departments', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM departments ORDER BY name');
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Error.' }); }
});

router.get('/subjects', verifyToken, async (req, res) => {
  const { department_id, year } = req.query;
  try {
    let q = 'SELECT * FROM subjects WHERE 1=1';
    const p = [];
    if (department_id) { q += ' AND department_id=?'; p.push(department_id); }
    if (year) { q += ' AND year=?'; p.push(year); }
    const [rows] = await db.query(q, p);
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Error.' }); }
});

module.exports = router;

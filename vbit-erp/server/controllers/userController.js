const db = require('../config/db');
const bcrypt = require('bcryptjs');

const getAllUsers = async (req, res) => {
  const { role, department } = req.query;
  let query = 'SELECT id, name, email, role, department, phone, roll_number, employee_id, year, section, subjects, is_active, created_at FROM users WHERE 1=1';
  const params = [];
  if (role) { query += ' AND role = ?'; params.push(role); }
  if (department) { query += ' AND department = ?'; params.push(department); }
  query += ' ORDER BY created_at DESC';
  try {
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('getAllUsers error:', error);
    res.status(500).json({ message: 'Error fetching users.' });
  }
};

const getUserById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, department, phone, roll_number, employee_id, year, section, subjects FROM users WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user.' });
  }
};

const createUser = async (req, res) => {
  const { name, email, password, role, department, roll_number, employee_id, year, section, phone, subjects } = req.body;
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ message: 'Email already exists.' });

    const hashedPassword = await bcrypt.hash(password || 'vbit@123', 10);
    await db.query(
      'INSERT INTO users (name, email, password, role, department, roll_number, employee_id, year, section, phone, subjects) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [name, email, hashedPassword, role, department, roll_number || null, employee_id || null, year || null, section || null, phone || null, subjects || null]
    );
    res.status(201).json({ message: 'User created successfully!' });
  } catch (error) {
    console.error('createUser error:', error);
    res.status(500).json({ message: 'Error creating user.' });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, role, department, roll_number, employee_id, year, section, phone, is_active, subjects } = req.body;

  try {
    // Check if user exists first
    const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await db.query(
      `UPDATE users SET 
        name = ?, 
        email = ?, 
        role = ?, 
        department = ?, 
        roll_number = ?, 
        employee_id = ?, 
        year = ?, 
        section = ?, 
        phone = ?, 
        is_active = ?,
        subjects = ?
      WHERE id = ?`,
      [
        name || null,
        email || null,
        role || null,
        department || null,
        roll_number || null,
        employee_id || null,
        year || null,
        section || null,
        phone || null,
        is_active !== undefined ? is_active : true,
        subjects || null,
        id
      ]
    );

    res.json({ message: 'User updated successfully!' });
  } catch (error) {
    console.error('updateUser error:', error);
    res.status(500).json({ message: 'Error updating user: ' + error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    await db.query('UPDATE users SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deactivated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user.' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [[students]] = await db.query("SELECT COUNT(*) as count FROM users WHERE role='student' AND is_active=TRUE");
    const [[teachers]] = await db.query("SELECT COUNT(*) as count FROM users WHERE role='teacher' AND is_active=TRUE");
    const [[departments]] = await db.query("SELECT COUNT(*) as count FROM departments");
    const [[attendance]] = await db.query("SELECT ROUND(AVG(CASE WHEN status='present' THEN 100 ELSE 0 END),2) as avg FROM attendance");
    const [recentUsers] = await db.query("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5");

    res.json({
      total_students: students.count,
      total_teachers: teachers.count,
      total_departments: departments.count,
      avg_attendance: attendance.avg || 0,
      recent_users: recentUsers
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    res.status(500).json({ message: 'Error fetching stats.' });
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, getDashboardStats };

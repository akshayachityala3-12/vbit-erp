const db = require('../config/db');

// Mark attendance for a class
const markAttendance = async (req, res) => {
  const { timetable_id, date, attendance_data } = req.body;
  // attendance_data: [{student_id, status}]

  if (!timetable_id || !date || !attendance_data) {
    return res.status(400).json({ message: 'Missing required fields.' });
  }

  try {
    // Delete existing records for this slot+date
    await db.query('DELETE FROM attendance WHERE timetable_id = ? AND date = ?', [timetable_id, date]);

    // Insert new records
    const values = attendance_data.map(a => [a.student_id, timetable_id, date, a.status, req.user.id]);
    await db.query(
      'INSERT INTO attendance (student_id, timetable_id, date, status, marked_by) VALUES ?',
      [values]
    );

    res.json({ message: 'Attendance marked successfully!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error marking attendance.' });
  }
};

// Get attendance for a student
const getStudentAttendance = async (req, res) => {
  const { student_id } = req.params;
  const { month, year } = req.query;
  try {
    let query = `
      SELECT a.*, s.name as subject_name, t.day, t.period, t.start_time
      FROM attendance a
      JOIN timetable t ON a.timetable_id = t.id
      JOIN subjects s ON t.subject_id = s.id
      WHERE a.student_id = ?
    `;
    const params = [student_id];

    if (month && year) {
      query += ' AND MONTH(a.date) = ? AND YEAR(a.date) = ?';
      params.push(month, year);
    }

    query += ' ORDER BY a.date DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching attendance.' });
  }
};

// Get attendance percentage per subject for student
const getAttendanceStats = async (req, res) => {
  const { student_id } = req.params;
  try {
    const [stats] = await db.query(`
      SELECT 
        s.name as subject_name, s.code,
        COUNT(*) as total_classes,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count,
        ROUND((SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as percentage
      FROM attendance a
      JOIN timetable t ON a.timetable_id = t.id
      JOIN subjects s ON t.subject_id = s.id
      WHERE a.student_id = ?
      GROUP BY s.id, s.name, s.code
    `, [student_id]);

    const [overall] = await db.query(`
      SELECT 
        COUNT(*) as total_classes,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_count,
        ROUND((SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as overall_percentage
      FROM attendance WHERE student_id = ?
    `, [student_id]);

    res.json({ by_subject: stats, overall: overall[0] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats.' });
  }
};

// Get class attendance for a teacher
const getClassAttendance = async (req, res) => {
  const { timetable_id, date } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT a.*, u.name as student_name, u.roll_number
      FROM attendance a
      JOIN users u ON a.student_id = u.id
      WHERE a.timetable_id = ? AND a.date = ?
      ORDER BY u.roll_number
    `, [timetable_id, date]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching class attendance.' });
  }
};

// Get analytics for admin
const getAttendanceAnalytics = async (req, res) => {
  try {
    const [departmentStats] = await db.query(`
      SELECT d.name as department, d.code,
             COUNT(DISTINCT a.student_id) as total_students,
             ROUND(AVG(CASE WHEN a.status='present' THEN 100 ELSE 0 END), 2) as avg_attendance
      FROM attendance a
      JOIN timetable t ON a.timetable_id = t.id
      JOIN departments d ON t.department_id = d.id
      GROUP BY d.id, d.name, d.code
    `);

    const [weeklyTrend] = await db.query(`
      SELECT DATE(date) as date,
             COUNT(*) as total,
             SUM(CASE WHEN status='present' THEN 1 ELSE 0 END) as present
      FROM attendance
      WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE(date)
      ORDER BY date ASC
    `);

    const [summary] = await db.query(`
      SELECT 
        COUNT(DISTINCT student_id) as total_students_tracked,
        ROUND(AVG(CASE WHEN status='present' THEN 100 ELSE 0 END), 2) as overall_avg,
        COUNT(*) as total_records
      FROM attendance
    `);

    res.json({ department_stats: departmentStats, weekly_trend: weeklyTrend, summary: summary[0] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics.' });
  }
};

module.exports = { markAttendance, getStudentAttendance, getAttendanceStats, getClassAttendance, getAttendanceAnalytics };

const db = require('../config/db');

// Get timetable for dept/year/section
const getTimetable = async (req, res) => {
  const { department_id, year, section } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT t.*, s.name as subject_name, s.code as subject_code,
             u.name as teacher_name, c.room_number, d.name as dept_name
      FROM timetable t
      JOIN subjects s ON t.subject_id = s.id
      JOIN users u ON t.teacher_id = u.id
      LEFT JOIN classrooms c ON t.classroom_id = c.id
      JOIN departments d ON t.department_id = d.id
      WHERE t.department_id = ? AND t.year = ? AND t.section = ? AND t.is_active = TRUE
      ORDER BY FIELD(t.day,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'), t.period
    `, [department_id, year, section]);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching timetable.' });
  }
};

// Get teacher's timetable
const getTeacherTimetable = async (req, res) => {
  const { teacher_id } = req.params;
  try {
    const [rows] = await db.query(`
      SELECT t.*, s.name as subject_name, s.code as subject_code,
             d.name as dept_name, c.room_number, t.section, t.year
      FROM timetable t
      JOIN subjects s ON t.subject_id = s.id
      JOIN departments d ON t.department_id = d.id
      LEFT JOIN classrooms c ON t.classroom_id = c.id
      WHERE t.teacher_id = ? AND t.is_active = TRUE
      ORDER BY FIELD(t.day,'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'), t.period
    `, [teacher_id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teacher timetable.' });
  }
};

// AI Timetable Generator
const generateTimetable = async (req, res) => {
  const { department_id, year, section } = req.body;

  if (!department_id || !year || !section) {
    return res.status(400).json({ message: 'Department, year, and section are required.' });
  }

  try {
    // Step 1: Fetch subjects for this dept+year
    const [subjects] = await db.query(
      'SELECT * FROM subjects WHERE department_id = ? AND year = ?',
      [department_id, year]
    );

    if (subjects.length === 0) {
      return res.status(400).json({ message: 'No subjects found for this department and year.' });
    }

    // Step 2: Fetch teachers in this department
    const [teachers] = await db.query(
      "SELECT * FROM users WHERE role = 'teacher' AND department = (SELECT code FROM departments WHERE id = ?)",
      [department_id]
    );

    // Step 3: Fetch classrooms
    const [classrooms] = await db.query("SELECT * FROM classrooms WHERE room_type = 'lecture' AND is_available = TRUE");

    if (classrooms.length === 0) {
      return res.status(400).json({ message: 'No classrooms available.' });
    }

    // Step 4: Clear existing timetable for this group
    await db.query(
      'UPDATE timetable SET is_active = FALSE WHERE department_id = ? AND year = ? AND section = ?',
      [department_id, year, section]
    );

    // Step 5: AI GENERATION LOGIC
    // Define time slots
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const periods = [
      { period: 1, start: '09:00:00', end: '10:00:00' },
      { period: 2, start: '10:00:00', end: '11:00:00' },
      { period: 3, start: '11:15:00', end: '12:15:00' },
      { period: 4, start: '12:15:00', end: '13:15:00' },
      { period: 5, start: '14:00:00', end: '15:00:00' },
      { period: 6, start: '15:00:00', end: '16:00:00' },
    ];

    // Track assignments to avoid conflicts
    const teacherBusy = {}; // teacherId -> Set of "day-period"
    const classroomBusy = {}; // roomId -> Set of "day-period"

    teachers.forEach(t => { teacherBusy[t.id] = new Set(); });
    classrooms.forEach(c => { classroomBusy[c.id] = new Set(); });

    // Assign subjects to teachers round-robin
    const subjectTeacherMap = {};
    subjects.forEach((sub, idx) => {
      const teacher = teachers[idx % teachers.length];
      subjectTeacherMap[sub.id] = teacher ? teacher.id : (teachers[0] ? teachers[0].id : null);
    });

    const timetableEntries = [];

    // Distribute subjects across week (each subject ~3-4 times/week based on credits)
    const subjectSlots = [];
    subjects.forEach(sub => {
      const times = Math.min(sub.credits, 4);
      for (let i = 0; i < times; i++) {
        subjectSlots.push(sub);
      }
    });

    // Shuffle slots
    for (let i = subjectSlots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [subjectSlots[i], subjectSlots[j]] = [subjectSlots[j], subjectSlots[i]];
    }

    let slotIndex = 0;
    for (const day of days) {
      for (const periodSlot of periods) {
        if (slotIndex >= subjectSlots.length) break;

        const subject = subjectSlots[slotIndex];
        const teacherId = subjectTeacherMap[subject.id];
        const slotKey = `${day}-${periodSlot.period}`;

        // Check if teacher is busy
        if (!teacherId || teacherBusy[teacherId]?.has(slotKey)) {
          // Try next subject
          let found = false;
          for (let k = slotIndex + 1; k < subjectSlots.length; k++) {
            const altSubject = subjectSlots[k];
            const altTeacherId = subjectTeacherMap[altSubject.id];
            if (altTeacherId && !teacherBusy[altTeacherId]?.has(slotKey)) {
              subjectSlots[k] = subject;
              subjectSlots[slotIndex] = altSubject;
              found = true;
              break;
            }
          }
          if (!found) { slotIndex++; continue; }
        }

        const currentSubject = subjectSlots[slotIndex];
        const currentTeacherId = subjectTeacherMap[currentSubject.id];
        if (!currentTeacherId) { slotIndex++; continue; }

        // Find available classroom
        const availableRoom = classrooms.find(c => !classroomBusy[c.id]?.has(slotKey));
        if (!availableRoom) { slotIndex++; continue; }

        // Mark as busy
        teacherBusy[currentTeacherId].add(slotKey);
        classroomBusy[availableRoom.id].add(slotKey);

        timetableEntries.push([
          department_id, year, section, day,
          periodSlot.period, periodSlot.start, periodSlot.end,
          currentSubject.id, currentTeacherId, availableRoom.id
        ]);

        slotIndex++;
      }
    }

    // Insert generated timetable
    if (timetableEntries.length > 0) {
      await db.query(
        'INSERT INTO timetable (department_id, year, section, day, period, start_time, end_time, subject_id, teacher_id, classroom_id) VALUES ?',
        [timetableEntries]
      );
    }

    res.json({
      message: `✅ AI Timetable generated successfully! ${timetableEntries.length} slots created.`,
      slots_created: timetableEntries.length
    });

  } catch (error) {
    console.error('Generate timetable error:', error);
    res.status(500).json({ message: 'Error generating timetable.' });
  }
};

// Add manual timetable entry
const addTimetableEntry = async (req, res) => {
  const { department_id, year, section, day, period, start_time, end_time, subject_id, teacher_id, classroom_id } = req.body;
  try {
    // Check teacher conflict
    const [conflict] = await db.query(
      'SELECT id FROM timetable WHERE teacher_id=? AND day=? AND period=? AND is_active=TRUE AND NOT (department_id=? AND year=? AND section=?)',
      [teacher_id, day, period, department_id, year, section]
    );
    if (conflict.length > 0) {
      return res.status(409).json({ message: 'Teacher has another class at this time!' });
    }

    await db.query(
      'INSERT INTO timetable (department_id, year, section, day, period, start_time, end_time, subject_id, teacher_id, classroom_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [department_id, year, section, day, period, start_time, end_time, subject_id, teacher_id, classroom_id]
    );
    res.status(201).json({ message: 'Timetable entry added successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding timetable entry.' });
  }
};

const deleteTimetableEntry = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('UPDATE timetable SET is_active = FALSE WHERE id = ?', [id]);
    res.json({ message: 'Entry removed.' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing entry.' });
  }
};

module.exports = { getTimetable, getTeacherTimetable, generateTimetable, addTimetableEntry, deleteTimetableEntry };

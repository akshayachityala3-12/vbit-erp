const db = require('../config/db');

const createSubstituteRequest = async (req, res) => {
  const { timetable_id, date, reason } = req.body;
  const original_teacher_id = req.user.id;

  try {
    // Step 1: Get the timetable slot details
    const [timetableSlot] = await db.query(`
      SELECT t.*, 
             s.name as subject_name, 
             s.id as sub_id,
             s.code as subject_code,
             u.name as teacher_name, 
             u.department as teacher_dept,
             u.subjects as teacher_subjects
      FROM timetable t 
      JOIN subjects s ON t.subject_id = s.id
      JOIN users u ON t.teacher_id = u.id
      WHERE t.id = ?
    `, [timetable_id]);

    if (timetableSlot.length === 0) {
      return res.status(404).json({ message: 'Timetable slot not found.' });
    }

    const slot = timetableSlot[0];
    console.log('🔍 Finding substitute for subject:', slot.subject_name);
    console.log('📅 Day:', slot.day, '| Period:', slot.period);
    console.log('👤 Original teacher:', slot.teacher_name);

    // Step 2: Find ALL other active teachers (not the absent one)
    const [allTeachers] = await db.query(`
      SELECT id, name, email, subjects, department
      FROM users 
      WHERE role = 'teacher' 
        AND id != ? 
        AND is_active = TRUE
    `, [original_teacher_id]);

    console.log('👥 Total other teachers:', allTeachers.length);

    // Step 3: Filter teachers who teach the SAME subject
    // Check subjects column (comma separated subject names)
    const teachersWithSameSubject = allTeachers.filter(teacher => {
      if (!teacher.subjects) return false;
      const teacherSubjects = teacher.subjects.split(',').map(s => s.trim().toLowerCase());
      const targetSubject = slot.subject_name.toLowerCase();
      
      // Check if any of their subjects match
      return teacherSubjects.some(s => 
        s.includes(targetSubject) || 
        targetSubject.includes(s) ||
        s === targetSubject
      );
    });

    console.log('📚 Teachers with same subject:', teachersWithSameSubject.map(t => t.name));

    // Step 4: From same-subject teachers, find one FREE at this time slot
    let substituteTeacher = null;

    for (const teacher of teachersWithSameSubject) {
      const [conflict] = await db.query(`
        SELECT id FROM timetable 
        WHERE teacher_id = ? 
          AND day = ? 
          AND period = ? 
          AND is_active = TRUE
      `, [teacher.id, slot.day, slot.period]);

      if (conflict.length === 0) {
        substituteTeacher = teacher;
        console.log('✅ Found substitute with same subject:', teacher.name);
        break;
      } else {
        console.log('❌', teacher.name, 'has conflict at', slot.day, 'P', slot.period);
      }
    }

    // Step 5: If still no substitute found with same subject
    // Try matching by subject code from timetable (teacher who has taught same subject_id before)
    if (!substituteTeacher) {
      console.log('⚠️ No same-subject teacher found by name match, trying timetable match...');

      const [timetableTeachers] = await db.query(`
        SELECT DISTINCT u.id, u.name, u.email, u.subjects, u.department
        FROM users u
        JOIN timetable t2 ON t2.teacher_id = u.id
        WHERE t2.subject_id = ?
          AND u.id != ?
          AND u.role = 'teacher'
          AND u.is_active = TRUE
      `, [slot.sub_id, original_teacher_id]);

      console.log('📋 Teachers who taught same subject in timetable:', timetableTeachers.map(t => t.name));

      for (const teacher of timetableTeachers) {
        const [conflict] = await db.query(`
          SELECT id FROM timetable 
          WHERE teacher_id = ? AND day = ? AND period = ? AND is_active = TRUE
        `, [teacher.id, slot.day, slot.period]);

        if (conflict.length === 0) {
          substituteTeacher = teacher;
          console.log('✅ Found substitute from timetable match:', teacher.name);
          break;
        }
      }
    }

    // Step 6: Last resort — find ANY free teacher in same department
    // But ONLY if they have no subject conflicts
    if (!substituteTeacher) {
      console.log('⚠️ No subject-matched teacher found. No substitute available.');
    }

    // Step 7: Create the substitute log
    const [result] = await db.query(
      `INSERT INTO substitute_logs 
       (original_teacher_id, substitute_teacher_id, timetable_id, date, reason, status) 
       VALUES (?,?,?,?,?,?)`,
      [
        original_teacher_id,
        substituteTeacher ? substituteTeacher.id : null,
        timetable_id,
        date,
        reason,
        'pending'
      ]
    );

    // Step 8: Send notification to substitute teacher
    if (substituteTeacher) {
      await db.query(
        `INSERT INTO notifications 
         (title, message, type, target_role, target_user_id, created_by) 
         VALUES (?, ?, 'warning', 'teacher', ?, ?)`,
        [
          '🔔 Substitute Class Request',
          `You have been requested to substitute for ${slot.subject_name} class on ${slot.day} Period ${slot.period} (Date: ${date}). Original teacher: ${slot.teacher_name}. Please Accept or Reject from your dashboard.`,
          substituteTeacher.id,
          original_teacher_id
        ]
      );
      console.log('📨 Notification sent to:', substituteTeacher.name);
    }

    // Step 9: Also notify admin if no substitute found
    if (!substituteTeacher) {
      const [admins] = await db.query(`SELECT id FROM users WHERE role = 'admin' LIMIT 1`);
      if (admins.length > 0) {
        await db.query(
          `INSERT INTO notifications 
           (title, message, type, target_role, target_user_id, created_by) 
           VALUES (?, ?, 'alert', 'admin', ?, ?)`,
          [
            '🚨 No Substitute Found!',
            `${slot.teacher_name} is absent for ${slot.subject_name} on ${slot.day} P${slot.period} (${date}). No available substitute found. Please assign manually.`,
            admins[0].id,
            original_teacher_id
          ]
        );
      }
    }

    res.status(201).json({
      message: substituteTeacher
        ? `✅ Substitute request sent to ${substituteTeacher.name}! They teach ${slot.subject_name} and are free at this time.`
        : `⚠️ No substitute found who teaches ${slot.subject_name} and is free on ${slot.day} Period ${slot.period}. Admin has been notified.`,
      substitute_found: !!substituteTeacher,
      substitute_name: substituteTeacher?.name || null,
      subject: slot.subject_name,
      request_id: result.insertId
    });

  } catch (error) {
    console.error('createSubstituteRequest error:', error);
    res.status(500).json({ message: 'Error creating substitute request: ' + error.message });
  }
};

const getSubstituteRequests = async (req, res) => {
  const { teacher_id, status } = req.query;
  try {
    let query = `
      SELECT sl.*, 
             u1.name as original_teacher_name,
             u2.name as substitute_teacher_name,
             tt.day, tt.period, tt.start_time, tt.section, tt.year,
             s.name as subject_name,
             d.name as dept_name
      FROM substitute_logs sl
      JOIN users u1 ON sl.original_teacher_id = u1.id
      LEFT JOIN users u2 ON sl.substitute_teacher_id = u2.id
      JOIN timetable tt ON sl.timetable_id = tt.id
      JOIN subjects s ON tt.subject_id = s.id
      JOIN departments d ON tt.department_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (teacher_id) {
      query += ' AND (sl.original_teacher_id = ? OR sl.substitute_teacher_id = ?)';
      params.push(teacher_id, teacher_id);
    }
    if (status) {
      query += ' AND sl.status = ?';
      params.push(status);
    }

    query += ' ORDER BY sl.created_at DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('getSubstituteRequests error:', error);
    res.status(500).json({ message: 'Error fetching requests.' });
  }
};

const respondToSubstitute = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await db.query('UPDATE substitute_logs SET status = ? WHERE id = ?', [status, id]);

    // Notify original teacher about the response
    const [request] = await db.query(`
      SELECT sl.*, 
             u1.name as original_name, 
             u2.name as sub_name,
             s.name as subject_name, 
             tt.day, tt.period
      FROM substitute_logs sl
      JOIN users u1 ON sl.original_teacher_id = u1.id
      LEFT JOIN users u2 ON sl.substitute_teacher_id = u2.id
      JOIN timetable tt ON sl.timetable_id = tt.id
      JOIN subjects s ON tt.subject_id = s.id
      WHERE sl.id = ?
    `, [id]);

    if (request.length > 0) {
      const r = request[0];
      const emoji = status === 'accepted' ? '✅' : '❌';
      await db.query(
        `INSERT INTO notifications 
         (title, message, type, target_role, target_user_id, created_by)
         VALUES (?, ?, ?, 'teacher', ?, ?)`,
        [
          `${emoji} Substitute Request ${status.toUpperCase()}`,
          `${r.sub_name} has ${status} your substitute request for ${r.subject_name} on ${r.day} Period ${r.period}.`,
          status === 'accepted' ? 'success' : 'warning',
          r.original_teacher_id,
          r.substitute_teacher_id
        ]
      );
    }

    res.json({ message: `Request ${status} successfully!` });
  } catch (error) {
    console.error('respondToSubstitute error:', error);
    res.status(500).json({ message: 'Error updating request.' });
  }
};

module.exports = { createSubstituteRequest, getSubstituteRequests, respondToSubstitute };

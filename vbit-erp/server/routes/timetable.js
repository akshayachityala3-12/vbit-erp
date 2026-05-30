const express = require('express');
const router = express.Router();
const { getTimetable, getTeacherTimetable, generateTimetable, addTimetableEntry, deleteTimetableEntry } = require('../controllers/timetableController');
const { verifyToken, isAdmin, isTeacher } = require('../middleware/auth');

router.get('/', verifyToken, getTimetable);
router.get('/teacher/:teacher_id', verifyToken, getTeacherTimetable);
router.post('/generate', verifyToken, isAdmin, generateTimetable);
router.post('/', verifyToken, isAdmin, addTimetableEntry);
router.delete('/:id', verifyToken, isAdmin, deleteTimetableEntry);

module.exports = router;

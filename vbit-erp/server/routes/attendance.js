// attendance.js
const express = require('express');
const router = express.Router();
const { markAttendance, getStudentAttendance, getAttendanceStats, getClassAttendance, getAttendanceAnalytics } = require('../controllers/attendanceController');
const { verifyToken, isAdmin, isTeacher } = require('../middleware/auth');

router.post('/mark', verifyToken, isTeacher, markAttendance);
router.get('/student/:student_id', verifyToken, getStudentAttendance);
router.get('/stats/:student_id', verifyToken, getAttendanceStats);
router.get('/class', verifyToken, isTeacher, getClassAttendance);
router.get('/analytics', verifyToken, isAdmin, getAttendanceAnalytics);

module.exports = router;

const express = require('express');
const router = express.Router();
const { createSubstituteRequest, getSubstituteRequests, respondToSubstitute } = require('../controllers/substituteController');
const { verifyToken, isTeacher } = require('../middleware/auth');

router.post('/', verifyToken, isTeacher, createSubstituteRequest);
router.get('/', verifyToken, getSubstituteRequests);
router.put('/:id/respond', verifyToken, isTeacher, respondToSubstitute);

module.exports = router;

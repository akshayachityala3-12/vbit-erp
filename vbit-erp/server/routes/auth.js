// routes/auth.js
const express = require('express');
const router = express.Router();
const { login, signup, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

router.post('/login', login);
router.post('/signup', signup);
router.get('/me', verifyToken, getMe);

module.exports = router;

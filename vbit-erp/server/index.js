const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/timetable', require('./routes/timetable'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/substitute', require('./routes/substitute'));
app.use('/api/notifications', require('./routes/notifications'));

// Health check
app.get('/', (req, res) => {
  res.json({ 
    message: '🎓 VBIT ERP API is running!', 
    version: '1.0.0',
    college: 'Vignana Bharathi Institute of Technology'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║   VBIT ERP Server Running            ║
  ║   Port: ${PORT}                          ║
  ║   http://localhost:${PORT}               ║
  ╚══════════════════════════════════════╝
  `);
});

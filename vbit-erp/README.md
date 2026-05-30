# 🎓 VBIT ERP — AI Smart Timetable & College Management System
### Vignana Bharathi Institute of Technology, Hyderabad

---

## 📋 PROJECT OVERVIEW

A fully professional AI-powered College ERP and Smart Timetable system built as a BTech student project.

**Tech Stack:**
- Frontend: React.js + Vite + Tailwind CSS + Framer Motion + Recharts
- Backend: Node.js + Express.js
- Database: MySQL (via XAMPP/phpMyAdmin)
- Auth: JWT (JSON Web Tokens)
- PDF Export: jsPDF + jspdf-autotable

---

## 🚀 STEP-BY-STEP SETUP GUIDE (XAMPP)

### STEP 1: Install Required Software

1. **XAMPP** — https://www.apachefriends.org/download.html
2. **Node.js** (v18+) — https://nodejs.org
3. **VS Code** (recommended) — https://code.visualstudio.com

---

### STEP 2: Start XAMPP Services

1. Open **XAMPP Control Panel**
2. Click **Start** next to **Apache**
3. Click **Start** next to **MySQL**
4. Wait for both to show **green/running** status

---

### STEP 3: Import Database

1. Open browser → go to: **http://localhost/phpmyadmin**
2. Click **"New"** on the left sidebar
3. Database name: `vbit_erp` → Click **Create**
4. Click on `vbit_erp` database (now selected)
5. Click **"Import"** tab at the top
6. Click **"Choose File"** → select `database/vbit_erp.sql`
7. Click **"Go"** at the bottom
8. You should see: ✅ "Import has been successfully finished"

---

### STEP 4: Configure Backend

1. Open `server/.env` file
2. Check these settings:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          ← Leave empty if no XAMPP MySQL password
DB_NAME=vbit_erp
JWT_SECRET=vbit_erp_super_secret_key_2024
```

> ⚠️ If you set a MySQL password in XAMPP, enter it in DB_PASSWORD

---

### STEP 5: Install & Run Backend

Open a terminal in the `server/` folder:

```bash
cd server
npm install
npm start
```

You should see:
```
✅ MySQL connected successfully!
╔══════════════════════════════════════╗
║   VBIT ERP Server Running            ║
║   Port: 5000                         ║
║   http://localhost:5000              ║
╚══════════════════════════════════════╝
```

---

### STEP 6: Install & Run Frontend

Open a **new terminal** in the `client/` folder:

```bash
cd client
npm install
npm run dev
```

You should see:
```
  VITE v4.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

---

### STEP 7: Open the Application

Open browser → go to: **http://localhost:5173**

---

## 🔐 LOGIN CREDENTIALS

| Role    | Email                       | Password   |
|---------|-----------------------------|------------|
| Admin   | admin@vbit.ac.in            | admin123   |
| Teacher | rajesh@vbit.ac.in           | teacher123 |
| Student | arjun@student.vbit.ac.in   | student123 |

---

## 📁 FOLDER STRUCTURE

```
vbit-erp/
├── client/                  ← React Frontend
│   ├── src/
│   │   ├── pages/           ← All pages (Landing, Login, Dashboards...)
│   │   ├── components/      ← Reusable components (Sidebar...)
│   │   ├── context/         ← AuthContext (user state)
│   │   ├── utils/           ← API helper (Axios)
│   │   ├── App.jsx          ← Router setup
│   │   └── index.css        ← Global styles + Tailwind
│   ├── package.json
│   └── vite.config.js
│
├── server/                  ← Node.js Backend
│   ├── config/
│   │   └── db.js            ← MySQL connection
│   ├── controllers/         ← Business logic
│   │   ├── authController.js
│   │   ├── timetableController.js
│   │   ├── attendanceController.js
│   │   ├── userController.js
│   │   └── substituteController.js
│   ├── middleware/
│   │   └── auth.js          ← JWT verification
│   ├── routes/              ← API endpoints
│   ├── index.js             ← Main server file
│   └── .env                 ← Configuration
│
└── database/
    └── vbit_erp.sql         ← Complete database schema + seed data
```

---

## 🌐 API ENDPOINTS

| Method | Endpoint                        | Description                    |
|--------|---------------------------------|--------------------------------|
| POST   | /api/auth/login                 | User login                     |
| POST   | /api/auth/signup                | User registration               |
| GET    | /api/users                      | Get all users (admin)          |
| POST   | /api/users                      | Create user (admin)            |
| GET    | /api/timetable                  | Get timetable for dept/yr/sec  |
| POST   | /api/timetable/generate         | AI generate timetable (admin)  |
| POST   | /api/attendance/mark            | Mark attendance (teacher)      |
| GET    | /api/attendance/stats/:id       | Student attendance stats       |
| GET    | /api/attendance/analytics       | Overall analytics (admin)      |
| POST   | /api/substitute                 | Request substitute (teacher)   |
| GET    | /api/notifications              | Get notifications              |

---

## 🤖 HOW THE AI TIMETABLE GENERATOR WORKS

The AI Timetable Generator uses a **constraint-based scheduling algorithm**:

1. **Fetches** all subjects for selected department + year
2. **Fetches** all teachers in that department
3. **Calculates** how many classes per subject (based on credits)
4. **Assigns** teachers to subjects (round-robin distribution)
5. **Checks conflicts** — no teacher overlap, no classroom overlap
6. **Fills** the weekly timetable (Mon-Fri, 6 periods/day)
7. **Saves** to database automatically

This simulates AI behavior without actual machine learning — perfect for demo!

---

## 🎯 FEATURES FOR PRESENTATION

### Admin Portal:
- ✅ Dashboard with live stats (students, teachers, departments, attendance%)
- ✅ Weekly attendance bar chart + department pie chart
- ✅ Add/Delete teachers and students
- ✅ AI Timetable Generator (one-click)
- ✅ Send announcements to all users

### Teacher Portal:
- ✅ My timetable view
- ✅ Mark attendance with one-click all-present/absent
- ✅ Download attendance PDF report
- ✅ Submit substitute request (AI finds replacement)
- ✅ Accept/Reject substitute requests

### Student Portal:
- ✅ Attendance percentage gauge (with risk warning if < 75%)
- ✅ Subject-wise attendance bars
- ✅ Today's class schedule
- ✅ Announcements panel

### Timetable:
- ✅ Colorful professional grid table
- ✅ Download as PDF with college header

---

## 🎤 HOW TO EXPLAIN TO PROFESSORS

### What is this project?
"This is an AI-powered College ERP system for VBIT Hyderabad. It manages students, teachers, timetables, and attendance — all in one web application."

### What is special about it?
"The AI Timetable Generator automatically creates conflict-free timetables by checking teacher availability, classroom availability, and subject credit hours — saving hours of manual scheduling work."

### What technologies did you use?
"Frontend: React.js for the UI, Tailwind CSS for styling, Framer Motion for animations, Recharts for charts.
Backend: Node.js and Express.js for the server API.
Database: MySQL via XAMPP for data storage.
Security: JWT (JSON Web Tokens) for authentication, bcrypt for password hashing."

### How does role-based access work?
"We have three roles — Admin, Teacher, and Student. Each role has different permissions:
- Admin can manage everything
- Teachers can mark attendance and request substitutes  
- Students can only view their timetable and attendance"

### What is the substitute teacher system?
"When a teacher marks themselves absent, the system automatically finds another teacher who teaches the same subject and is free at that time slot. It then sends them a notification to accept or reject."

---

## ⚠️ COMMON ISSUES & FIXES

| Problem | Fix |
|---------|-----|
| "Cannot connect to MySQL" | Make sure XAMPP MySQL is running |
| "Database not found" | Import the SQL file again in phpMyAdmin |
| "npm not found" | Install Node.js from nodejs.org |
| Frontend not loading | Make sure `npm run dev` is running in client folder |
| API errors | Make sure `npm start` is running in server folder |
| Login fails | Double-check credentials and that SQL was imported |
| Port 5000 busy | Change PORT in server/.env to 5001 |

---

## 📝 QUICK START SUMMARY

```
1. Start XAMPP → Apache + MySQL
2. phpMyAdmin → Import database/vbit_erp.sql
3. Terminal 1: cd server && npm install && npm start
4. Terminal 2: cd client && npm install && npm run dev
5. Browser: http://localhost:5173
6. Login: admin@vbit.ac.in / admin123
```

---

*VBIT ERP System — BTech Student Project 2024*
*Vignana Bharathi Institute of Technology, Hyderabad*

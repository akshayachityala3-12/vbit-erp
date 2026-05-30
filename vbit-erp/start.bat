@echo off
echo ============================================
echo   VBIT ERP System - Quick Start
echo   Vignana Bharathi Institute of Technology
echo ============================================
echo.
echo [1/2] Starting Backend Server...
start cmd /k "cd server && npm install && npm start"
echo.
timeout /t 3
echo [2/2] Starting Frontend...
start cmd /k "cd client && npm install && npm run dev"
echo.
echo ============================================
echo Both servers are starting...
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Login: admin@vbit.ac.in / admin123
echo ============================================
timeout /t 5
start http://localhost:5173

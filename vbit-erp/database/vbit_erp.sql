-- VBIT ERP Database Schema
-- Import this file in phpMyAdmin

CREATE DATABASE IF NOT EXISTS vbit_erp;
USE vbit_erp;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','teacher','student') NOT NULL DEFAULT 'student',
  department VARCHAR(100),
  phone VARCHAR(15),
  roll_number VARCHAR(20),
  employee_id VARCHAR(20),
  year INT,
  section VARCHAR(5),
  profile_image VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Departments Table
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(10) NOT NULL UNIQUE,
  hod_id INT,
  total_students INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subjects Table
CREATE TABLE IF NOT EXISTS subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL,
  department_id INT,
  credits INT DEFAULT 3,
  year INT,
  semester INT,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- Classrooms Table
CREATE TABLE IF NOT EXISTS classrooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_number VARCHAR(20) NOT NULL UNIQUE,
  capacity INT DEFAULT 60,
  room_type ENUM('lecture','lab','seminar') DEFAULT 'lecture',
  building VARCHAR(50),
  is_available BOOLEAN DEFAULT TRUE
);

-- Timetable Table
CREATE TABLE IF NOT EXISTS timetable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department_id INT NOT NULL,
  year INT NOT NULL,
  section VARCHAR(5) NOT NULL,
  day ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday') NOT NULL,
  period INT NOT NULL COMMENT '1-8 periods',
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  subject_id INT NOT NULL,
  teacher_id INT NOT NULL,
  classroom_id INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (teacher_id) REFERENCES users(id),
  FOREIGN KEY (classroom_id) REFERENCES classrooms(id)
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  timetable_id INT NOT NULL,
  date DATE NOT NULL,
  status ENUM('present','absent','late') DEFAULT 'absent',
  marked_by INT,
  remarks VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id),
  FOREIGN KEY (timetable_id) REFERENCES timetable(id),
  FOREIGN KEY (marked_by) REFERENCES users(id)
);

-- Substitute Logs Table
CREATE TABLE IF NOT EXISTS substitute_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  original_teacher_id INT NOT NULL,
  substitute_teacher_id INT,
  timetable_id INT NOT NULL,
  date DATE NOT NULL,
  reason VARCHAR(255),
  status ENUM('pending','accepted','rejected','auto_assigned') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (original_teacher_id) REFERENCES users(id),
  FOREIGN KEY (substitute_teacher_id) REFERENCES users(id),
  FOREIGN KEY (timetable_id) REFERENCES timetable(id)
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('info','warning','success','alert') DEFAULT 'info',
  target_role ENUM('all','admin','teacher','student') DEFAULT 'all',
  target_user_id INT,
  is_read BOOLEAN DEFAULT FALSE,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Assignments Table
CREATE TABLE IF NOT EXISTS assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  subject_id INT NOT NULL,
  teacher_id INT NOT NULL,
  department_id INT,
  year INT,
  section VARCHAR(5),
  due_date DATE,
  file_path VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- Exam Schedule Table
CREATE TABLE IF NOT EXISTS exam_schedule (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_id INT NOT NULL,
  exam_type ENUM('mid1','mid2','external','unit_test') DEFAULT 'mid1',
  exam_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  classroom_id INT,
  department_id INT,
  year INT,
  section VARCHAR(5),
  max_marks INT DEFAULT 100,
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (classroom_id) REFERENCES classrooms(id)
);

-- ============================================
-- SEED DATA
-- ============================================

-- Insert Departments
INSERT INTO departments (name, code) VALUES
('Computer Science & Engineering', 'CSE'),
('Electronics & Communication Engineering', 'ECE'),
('Electrical & Electronics Engineering', 'EEE'),
('Mechanical Engineering', 'MECH'),
('Civil Engineering', 'CIVIL');

-- Insert Classrooms
INSERT INTO classrooms (room_number, capacity, room_type, building) VALUES
('CS-101', 60, 'lecture', 'Block A'),
('CS-102', 60, 'lecture', 'Block A'),
('CS-LAB-1', 30, 'lab', 'Block A'),
('CS-LAB-2', 30, 'lab', 'Block A'),
('EC-201', 60, 'lecture', 'Block B'),
('EC-LAB-1', 30, 'lab', 'Block B'),
('SEMINAR-HALL', 120, 'seminar', 'Main Block'),
('EE-301', 60, 'lecture', 'Block C');

-- Insert Admin User (password: admin123)
INSERT INTO users (name, email, password, role, department) VALUES
('Dr. Admin VBIT', 'admin@vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'admin', 'Administration');

-- Insert Teachers (password: teacher123)
INSERT INTO users (name, email, password, role, department, employee_id) VALUES
('Dr. Rajesh Kumar', 'rajesh@vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'teacher', 'CSE', 'EMP001'),
('Prof. Sunita Sharma', 'sunita@vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'teacher', 'CSE', 'EMP002'),
('Dr. Venkat Reddy', 'venkat@vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'teacher', 'ECE', 'EMP003'),
('Prof. Anita Rao', 'anita@vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'teacher', 'CSE', 'EMP004'),
('Dr. Suresh Babu', 'suresh@vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'teacher', 'MECH', 'EMP005');

-- Insert Students (password: student123)
INSERT INTO users (name, email, password, role, department, roll_number, year, section) VALUES
('Arjun Sharma', 'arjun@student.vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'student', 'CSE', '21B01A0501', 2, 'A'),
('Priya Patel', 'priya@student.vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'student', 'CSE', '21B01A0502', 2, 'A'),
('Rahul Singh', 'rahul@student.vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'student', 'ECE', '21B01B0501', 2, 'A'),
('Sneha Reddy', 'sneha@student.vbit.ac.in', '$2b$10$rOxpHHipPYjhFb7S3BZnRuF7yfDgq3U6Z5kX8mVwLqYiCgN.pP4.6', 'student', 'CSE', '21B01A0503', 2, 'B');

-- Insert Subjects
INSERT INTO subjects (name, code, department_id, credits, year, semester) VALUES
('Data Structures & Algorithms', 'CS301', 1, 4, 2, 3),
('Database Management Systems', 'CS302', 1, 3, 2, 3),
('Operating Systems', 'CS303', 1, 3, 2, 3),
('Computer Networks', 'CS304', 1, 3, 2, 4),
('Software Engineering', 'CS305', 1, 3, 2, 4),
('Machine Learning', 'CS401', 1, 4, 3, 5),
('Digital Electronics', 'EC301', 2, 4, 2, 3),
('Signals & Systems', 'EC302', 2, 3, 2, 3);

-- Insert Sample Timetable (CSE 2nd Year Section A)
INSERT INTO timetable (department_id, year, section, day, period, start_time, end_time, subject_id, teacher_id, classroom_id) VALUES
(1, 2, 'A', 'Monday', 1, '09:00:00', '10:00:00', 1, 2, 1),
(1, 2, 'A', 'Monday', 2, '10:00:00', '11:00:00', 2, 3, 1),
(1, 2, 'A', 'Monday', 3, '11:15:00', '12:15:00', 3, 4, 1),
(1, 2, 'A', 'Monday', 4, '12:15:00', '13:15:00', 4, 5, 1),
(1, 2, 'A', 'Tuesday', 1, '09:00:00', '10:00:00', 2, 3, 1),
(1, 2, 'A', 'Tuesday', 2, '10:00:00', '11:00:00', 1, 2, 1),
(1, 2, 'A', 'Tuesday', 3, '11:15:00', '12:15:00', 5, 6, 1),
(1, 2, 'A', 'Wednesday', 1, '09:00:00', '10:00:00', 3, 4, 1),
(1, 2, 'A', 'Wednesday', 2, '10:00:00', '11:00:00', 4, 5, 1),
(1, 2, 'A', 'Thursday', 1, '09:00:00', '10:00:00', 5, 6, 1),
(1, 2, 'A', 'Thursday', 2, '10:00:00', '11:00:00', 1, 2, 2),
(1, 2, 'A', 'Friday', 1, '09:00:00', '10:00:00', 2, 3, 1),
(1, 2, 'A', 'Friday', 2, '10:00:00', '11:00:00', 3, 4, 1);

-- Insert Sample Notifications
INSERT INTO notifications (title, message, type, target_role, created_by) VALUES
('Mid-Term Exams Schedule Released', 'Mid-1 examinations will be held from 15th June. Please check the exam schedule.', 'info', 'all', 1),
('Attendance Warning', 'Students with attendance below 75% will be detained. Please regularize your attendance.', 'warning', 'student', 1),
('Faculty Meeting', 'All faculty members are requested to attend the department meeting on Friday at 2 PM.', 'info', 'teacher', 1),
('Holiday Notice', 'College will be closed on Monday for Telangana Formation Day. Have a great holiday!', 'success', 'all', 1);

-- EduManage Database Setup for MySQL
-- Run this file in your KSWEB MySQL to create the database and tables

-- Create database
CREATE DATABASE IF NOT EXISTS edumanage;
USE edumanage;

-- Sessions table for authentication
CREATE TABLE IF NOT EXISTS sessions (
  sid VARCHAR(128) PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMP NOT NULL,
  INDEX IDX_session_expire (expire)
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  email VARCHAR(255) UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  profile_image_url VARCHAR(500),
  role ENUM('principal', 'teacher', 'parent') NOT NULL DEFAULT 'teacher',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Terms table
CREATE TABLE IF NOT EXISTS terms (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  is_active INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  student_id VARCHAR(20) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  grade VARCHAR(20) NOT NULL,
  section VARCHAR(5),
  email VARCHAR(255),
  phone VARCHAR(20),
  parent_name VARCHAR(200),
  parent_email VARCHAR(255),
  parent_phone VARCHAR(20),
  is_active INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  teacher_id VARCHAR(36),
  grade VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- Grades table
CREATE TABLE IF NOT EXISTS grades (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  student_id VARCHAR(36) NOT NULL,
  subject_id VARCHAR(36) NOT NULL,
  term_id VARCHAR(36) NOT NULL,
  teacher_id VARCHAR(36) NOT NULL,
  assessment_type VARCHAR(50) NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  max_score DECIMAL(5,2) DEFAULT 100,
  date TIMESTAMP NOT NULL,
  comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (subject_id) REFERENCES subjects(id),
  FOREIGN KEY (term_id) REFERENCES terms(id),
  FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- Insert sample data
-- Create principal user
INSERT IGNORE INTO users (id, email, first_name, last_name, role) VALUES 
('admin-001', 'principal@school.edu', 'Dr. Sarah', 'Wilson', 'principal');

-- Create a sample term
INSERT IGNORE INTO terms (id, name, start_date, end_date, is_active) VALUES 
('term-001', 'Fall 2024', '2024-09-01 00:00:00', '2024-12-20 23:59:59', 1);

-- Create sample teachers
INSERT IGNORE INTO users (id, email, first_name, last_name, role) VALUES 
('teacher-001', 'math.teacher@school.edu', 'John', 'Smith', 'teacher'),
('teacher-002', 'english.teacher@school.edu', 'Mary', 'Johnson', 'teacher'),
('teacher-003', 'science.teacher@school.edu', 'David', 'Brown', 'teacher');

-- Create sample subjects
INSERT IGNORE INTO subjects (id, name, code, teacher_id, grade) VALUES 
('subject-001', 'Mathematics', 'MATH101', 'teacher-001', 'Grade 10'),
('subject-002', 'English Literature', 'ENG101', 'teacher-002', 'Grade 10'),
('subject-003', 'Physics', 'PHY101', 'teacher-003', 'Grade 10');

-- Create sample students
INSERT IGNORE INTO students (id, student_id, first_name, last_name, grade, section, email, parent_name, parent_email) VALUES 
('student-001', 'STU001', 'Alice', 'Anderson', 'Grade 10', 'A', 'alice.anderson@student.edu', 'Robert Anderson', 'robert.anderson@parent.com'),
('student-002', 'STU002', 'Bob', 'Wilson', 'Grade 10', 'A', 'bob.wilson@student.edu', 'Jennifer Wilson', 'jennifer.wilson@parent.com'),
('student-003', 'STU003', 'Carol', 'Davis', 'Grade 10', 'B', 'carol.davis@student.edu', 'Michael Davis', 'michael.davis@parent.com');

-- Create sample grades
INSERT IGNORE INTO grades (student_id, subject_id, term_id, teacher_id, assessment_type, score, date) VALUES 
('student-001', 'subject-001', 'term-001', 'teacher-001', 'exam', 85.5, '2024-10-15 10:00:00'),
('student-001', 'subject-002', 'term-001', 'teacher-002', 'exam', 92.0, '2024-10-15 14:00:00'),
('student-001', 'subject-003', 'term-001', 'teacher-003', 'exam', 78.5, '2024-10-16 10:00:00'),
('student-002', 'subject-001', 'term-001', 'teacher-001', 'exam', 76.0, '2024-10-15 10:00:00'),
('student-002', 'subject-002', 'term-001', 'teacher-002', 'exam', 88.5, '2024-10-15 14:00:00'),
('student-002', 'subject-003', 'term-001', 'teacher-003', 'exam', 82.0, '2024-10-16 10:00:00');

COMMIT;
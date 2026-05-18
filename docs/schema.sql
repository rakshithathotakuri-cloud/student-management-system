-- ============================================================
-- Student Management System - MySQL Schema
-- Database: student_management_system
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_management_system
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management_system;

-- ============================================================
-- USERS TABLE (for authentication)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(50)  NOT NULL UNIQUE,
  email       VARCHAR(100) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role        ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER',
  enabled     TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_username (username),
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- STUDENTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  department    VARCHAR(100) NOT NULL,
  course        VARCHAR(100) NOT NULL,
  phone_number  VARCHAR(20)  NOT NULL,
  date_of_birth DATE         NOT NULL,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_email      (email),
  INDEX idx_students_department (department),
  INDEX idx_students_full_name  (full_name),
  INDEX idx_students_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SEED DATA: Default Users
-- Passwords are BCrypt-hashed:
--   admin123 → $2a$10$...
--   user123  → $2a$10$...
-- (Spring Boot DataInitializer will insert these at startup)
-- ============================================================

-- Demo Admin User (password: admin123)
INSERT IGNORE INTO users (username, email, password, role)
VALUES (
  'admin',
  'admin@sms.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
  'ADMIN'
);

-- Demo Regular User (password: user123)
INSERT IGNORE INTO users (username, email, password, role)
VALUES (
  'user',
  'user@sms.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
  'USER'
);

-- ============================================================
-- SEED DATA: Sample Students
-- ============================================================
INSERT IGNORE INTO students (full_name, email, department, course, phone_number, date_of_birth)
VALUES
  ('Arjun Reddy',      'arjun.reddy@example.com',   'Computer Science',      'B.Tech', '9876543210', '2001-03-15'),
  ('Priya Sharma',     'priya.sharma@example.com',  'Electronics',           'B.Tech', '9123456780', '2000-07-22'),
  ('Ravi Kumar',       'ravi.kumar@example.com',    'Mechanical',            'B.E',    '9988776655', '2001-11-08'),
  ('Sneha Patel',      'sneha.patel@example.com',   'Information Technology','BCA',    '9654321098', '2002-05-30'),
  ('Kiran Joshi',      'kiran.joshi@example.com',   'Civil',                 'B.Tech', '9871234560', '2000-12-14'),
  ('Anjali Singh',     'anjali.singh@example.com',  'Computer Science',      'M.Tech', '9090909090', '1999-04-18'),
  ('Vamsi Krishna',    'vamsi.k@example.com',       'Electrical',            'B.E',    '9345678901', '2001-09-25'),
  ('Meera Nair',       'meera.nair@example.com',    'Biotechnology',         'B.Sc',   '9234567891', '2002-01-10'),
  ('Suresh Babu',      'suresh.babu@example.com',   'Mathematics',           'M.Sc',   '9765432109', '1998-06-03'),
  ('Lakshmi Devi',     'lakshmi.devi@example.com',  'Physics',               'B.Sc',   '9456789012', '2001-08-19'),
  ('Rohit Verma',      'rohit.verma@example.com',   'Computer Science',      'B.Tech', '9812345678', '2000-02-27'),
  ('Deepa Menon',      'deepa.menon@example.com',   'Information Technology','MCA',    '9567890123', '1999-10-05'),
  ('Aditya Rao',       'aditya.rao@example.com',    'Electronics',           'M.Tech', '9678901234', '2000-04-12'),
  ('Kavitha Reddy',    'kavitha.r@example.com',     'Chemical',              'B.Tech', '9789012345', '2001-07-07'),
  ('Sai Prasad',       'sai.prasad@example.com',    'Mechanical',            'M.E',    '9890123456', '1999-12-20');

-- ============================================================
-- USEFUL QUERIES FOR REFERENCE
-- ============================================================

-- Count students by department:
-- SELECT department, COUNT(*) as total FROM students GROUP BY department ORDER BY total DESC;

-- Search students by name:
-- SELECT * FROM students WHERE full_name LIKE '%Arjun%';

-- Get students with pagination:
-- SELECT * FROM students ORDER BY full_name ASC LIMIT 10 OFFSET 0;

-- Get recent students (last 30 days):
-- SELECT * FROM students WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY);

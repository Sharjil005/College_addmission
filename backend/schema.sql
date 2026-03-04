-- Engineering College Admission System - Database Schema
-- Run this file to set up the database

CREATE DATABASE IF NOT EXISTS admission_db;
USE admission_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table (extended profile)
CREATE TABLE IF NOT EXISTS students (
  user_id INT PRIMARY KEY,
  dob DATE,
  phone VARCHAR(15),
  category ENUM('General','OBC','SC','ST'),
  address TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Branches table
CREATE TABLE IF NOT EXISTS branches (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  total_seats INT NOT NULL,
  available_seats INT NOT NULL
);

-- Applications table
CREATE TABLE IF NOT EXISTS applications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT UNIQUE,
  branch_id INT,
  twelfth_marks DECIMAL(5,2),
  entrance_score DECIMAL(5,2),
  status ENUM('pending','approved','rejected','waitlisted') DEFAULT 'pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);

-- Seed branches
INSERT INTO branches (name, total_seats, available_seats) VALUES
('Computer Science', 60, 60),
('Mechanical Engineering', 60, 60),
('Civil Engineering', 60, 60),
('Electronics & Communication', 60, 60),
('Information Technology', 60, 60)
ON DUPLICATE KEY UPDATE name = name;

-- Seed admin user (password: Admin@123)
-- bcrypt hash of 'Admin@123' with salt rounds 10
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@college.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'admin')
ON DUPLICATE KEY UPDATE email = email;

-- Note: The admin password hash above is for 'password' (bcrypt demo hash)
-- To set a proper admin password, run: node scripts/seedAdmin.js

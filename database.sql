-- Adaptive Online Examination System
-- Database Setup Script

-- Create database (if not exists)
CREATE DATABASE IF NOT EXISTS exam_db;
USE exam_db;

-- The tables will be created automatically by JPA
-- This script is for reference and manual setup if needed

-- Default Admin User (will be created on first run)
-- Username: admin
-- Password: admin123
-- Role: ADMIN

-- To manually insert admin (after tables are created):
-- INSERT INTO users (username, password, role, name, email, active, created_at, updated_at)
-- VALUES ('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', 'Administrator', 'admin@exam.com', TRUE, NOW(), NOW());
-- Note: The password is BCrypt hashed version of 'admin123'
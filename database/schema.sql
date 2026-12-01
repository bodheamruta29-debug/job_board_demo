-- Healthcare Job Board Database Schema
-- Compatible with MySQL 8.0+ / MariaDB 10.5+

CREATE DATABASE IF NOT EXISTS healthcare_job_board
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE healthcare_job_board;

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_admins_email (email)
) ENGINE=InnoDB;

-- 2. Jobs Table
CREATE TABLE IF NOT EXISTS jobs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  job_code VARCHAR(32) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  job_type ENUM('Contract', 'Travel', 'Permanent', 'Locum', 'Per Diem', 'Full-Time', 'Part-Time') NOT NULL,
  staff_type ENUM('RN', 'CNA', 'LPN', 'LVN', 'Allied Health', 'Physician', 'Nurse Practitioner') NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  city VARCHAR(120) NOT NULL,
  state VARCHAR(60) NOT NULL,
  pay_min DECIMAL(10, 2) NOT NULL,
  pay_max DECIMAL(10, 2) NOT NULL,
  pay_frequency ENUM('Weekly', 'Hourly', 'Annual') NOT NULL DEFAULT 'Weekly',
  shift ENUM('Day', 'Night', 'Evening', 'Rotating') NOT NULL DEFAULT 'Day',
  contract_duration VARCHAR(80) DEFAULT NULL,
  hours_per_week SMALLINT UNSIGNED DEFAULT 36,
  description TEXT NOT NULL,
  requirements TEXT NOT NULL,
  benefits TEXT DEFAULT NULL,
  expiration_date DATE DEFAULT NULL,
  status ENUM('draft', 'published', 'closed') NOT NULL DEFAULT 'draft',
  published_at TIMESTAMP NULL DEFAULT NULL,
  created_by INT UNSIGNED DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_jobs_created_by FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX idx_jobs_status_exp (status, expiration_date),
  INDEX idx_jobs_type (job_type),
  INDEX idx_jobs_staff (staff_type),
  INDEX idx_jobs_specialty (specialty),
  INDEX idx_jobs_location (state, city),
  INDEX idx_jobs_shift (shift),
  INDEX idx_jobs_created_at (created_at)
) ENGINE=InnoDB;

-- 3. Applications Table
CREATE TABLE IF NOT EXISTS applications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  job_id INT UNSIGNED NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  designation VARCHAR(100) NOT NULL,
  years_experience DECIMAL(4, 1) NOT NULL DEFAULT 0,
  resume_original_name VARCHAR(255) NOT NULL,
  resume_stored_name VARCHAR(255) NOT NULL,
  resume_mime_type VARCHAR(120) NOT NULL,
  resume_size INT UNSIGNED NOT NULL,
  consent_accepted TINYINT(1) NOT NULL DEFAULT 1,
  status ENUM('New', 'Under Review', 'Shortlisted', 'Hired', 'Rejected') NOT NULL DEFAULT 'New',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_applications_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  UNIQUE KEY uq_job_applicant_email (job_id, email),
  INDEX idx_applications_job_id (job_id),
  INDEX idx_applications_status (status),
  INDEX idx_applications_created_at (created_at)
) ENGINE=InnoDB;

-- 4. Talent Pool Table (General Resume Submissions)
CREATE TABLE IF NOT EXISTS talent_pool (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  designation VARCHAR(100) NOT NULL,
  years_experience DECIMAL(4, 1) NOT NULL DEFAULT 0,
  preferred_specialty VARCHAR(120) DEFAULT NULL,
  preferred_location VARCHAR(120) DEFAULT NULL,
  resume_original_name VARCHAR(255) NOT NULL,
  resume_stored_name VARCHAR(255) NOT NULL,
  resume_mime_type VARCHAR(120) NOT NULL,
  resume_size INT UNSIGNED NOT NULL,
  consent_accepted TINYINT(1) NOT NULL DEFAULT 1,
  status ENUM('New', 'Under Review', 'Shortlisted', 'Hired', 'Rejected') NOT NULL DEFAULT 'New',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_talent_pool_email (email),
  INDEX idx_talent_pool_status (status),
  INDEX idx_talent_pool_created_at (created_at)
) ENGINE=InnoDB;

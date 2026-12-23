-- ============================================================================
-- Kavin Portfolio — MySQL 8.0+ Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `kavin_portfolio`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `kavin_portfolio`;

-- ----------------------------------------------------------------------------
-- 1. Profile (Single-row portfolio owner metadata)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `profile` (
  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY DEFAULT 1,
  `full_name` VARCHAR(120) NOT NULL,
  `tagline` VARCHAR(160) NOT NULL,
  `headline` VARCHAR(240) NOT NULL,
  `bio` TEXT NOT NULL,
  `location` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `availability_status` VARCHAR(80) NOT NULL DEFAULT 'Available for select projects',
  `github_url` VARCHAR(255) DEFAULT NULL,
  `linkedin_url` VARCHAR(255) DEFAULT NULL,
  `instagram_url` VARCHAR(255) DEFAULT NULL,
  `resume_url` VARCHAR(255) DEFAULT NULL,
  `years_experience` TINYINT UNSIGNED NOT NULL DEFAULT 4,
  `projects_completed` SMALLINT UNSIGNED NOT NULL DEFAULT 28,
  `happy_clients` SMALLINT UNSIGNED NOT NULL DEFAULT 18,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Projects
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `projects` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(140) NOT NULL UNIQUE,
  `title` VARCHAR(160) NOT NULL,
  `subtitle` VARCHAR(220) NOT NULL,
  `description` TEXT NOT NULL,
  `full_case_study` MEDIUMTEXT DEFAULT NULL,
  `category` VARCHAR(60) NOT NULL,
  `tech_stack` JSON NOT NULL,
  `live_url` VARCHAR(255) DEFAULT NULL,
  `repo_url` VARCHAR(255) DEFAULT NULL,
  `gradient_from` VARCHAR(24) NOT NULL DEFAULT '#6366f1',
  `gradient_to` VARCHAR(24) NOT NULL DEFAULT '#ec4899',
  `metrics` JSON DEFAULT NULL,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_projects_category` (`category`),
  INDEX `idx_projects_featured_sort` (`featured`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Skills
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `skills` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(80) NOT NULL,
  `category` VARCHAR(60) NOT NULL,
  `proficiency` TINYINT UNSIGNED NOT NULL DEFAULT 85,
  `years_used` VARCHAR(20) DEFAULT '3+ yrs',
  `sort_order` INT NOT NULL DEFAULT 0,
  INDEX `idx_skills_category` (`category`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Experiences
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `experiences` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `role` VARCHAR(140) NOT NULL,
  `company` VARCHAR(140) NOT NULL,
  `location` VARCHAR(120) NOT NULL,
  `period` VARCHAR(80) NOT NULL,
  `is_current` TINYINT(1) NOT NULL DEFAULT 0,
  `summary` TEXT NOT NULL,
  `highlights` JSON NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  INDEX `idx_experiences_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Contact Messages
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `subject` VARCHAR(200) NOT NULL,
  `budget_range` VARCHAR(80) DEFAULT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('unread', 'read', 'archived') NOT NULL DEFAULT 'unread',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_messages_status_created` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

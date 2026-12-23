-- ============================================================================
-- Kavin Portfolio — PostgreSQL schema (used by the live site on Vercel + Neon)
-- Mirrors database/schema.sql (MySQL, used locally with XAMPP).
-- Flags stay SMALLINT 0/1 and JSON lists stay TEXT so both databases return
-- the same shapes to the Next.js API routes.
-- ============================================================================

CREATE TABLE IF NOT EXISTS profile (
  id SMALLINT NOT NULL PRIMARY KEY DEFAULT 1,
  full_name VARCHAR(120) NOT NULL,
  tagline VARCHAR(160) NOT NULL,
  headline VARCHAR(240) NOT NULL,
  bio TEXT NOT NULL,
  location VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  availability_status VARCHAR(80) NOT NULL DEFAULT 'Available for select projects',
  github_url VARCHAR(255) DEFAULT NULL,
  linkedin_url VARCHAR(255) DEFAULT NULL,
  instagram_url VARCHAR(255) DEFAULT NULL,
  resume_url VARCHAR(255) DEFAULT NULL,
  years_experience SMALLINT NOT NULL DEFAULT 4,
  projects_completed INTEGER NOT NULL DEFAULT 28,
  happy_clients INTEGER NOT NULL DEFAULT 18,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(140) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  subtitle VARCHAR(220) NOT NULL,
  description TEXT NOT NULL,
  full_case_study TEXT DEFAULT NULL,
  category VARCHAR(60) NOT NULL,
  tech_stack TEXT NOT NULL DEFAULT '[]',
  live_url VARCHAR(255) DEFAULT NULL,
  repo_url VARCHAR(255) DEFAULT NULL,
  gradient_from VARCHAR(24) NOT NULL DEFAULT '#6366f1',
  gradient_to VARCHAR(24) NOT NULL DEFAULT '#ec4899',
  metrics TEXT DEFAULT NULL,
  featured SMALLINT NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects (category);
CREATE INDEX IF NOT EXISTS idx_projects_featured_sort ON projects (featured, sort_order);

CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  category VARCHAR(60) NOT NULL,
  proficiency SMALLINT NOT NULL DEFAULT 85,
  years_used VARCHAR(20) DEFAULT '3+ yrs',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills (category, sort_order);

CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY,
  role VARCHAR(140) NOT NULL,
  company VARCHAR(140) NOT NULL,
  location VARCHAR(120) NOT NULL,
  period VARCHAR(80) NOT NULL,
  is_current SMALLINT NOT NULL DEFAULT 0,
  summary TEXT NOT NULL,
  highlights TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_experiences_sort ON experiences (sort_order);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  budget_range VARCHAR(80) DEFAULT NULL,
  message TEXT NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_messages_status_created ON contact_messages (status, created_at);

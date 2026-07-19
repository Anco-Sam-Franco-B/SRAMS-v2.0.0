-- ============================================================
-- SRAMS PostgreSQL Database Schema
-- Student Records and Academics Management System
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'attendance_status'
    ) THEN
        CREATE TYPE attendance_status AS ENUM (
            'PRESENT',
            'ABSENT',
            'LATE',
            'EXCUSED',
            'UNEXCUSED',
            'EARLY_LEAVE',
            'HALF_DAY',
            'SICK',
            'ON_LEAVE',
            'SUSPENDED',
            'NOT_MARKED'
        );
    END IF;
END $$;


CREATE TABLE IF NOT EXISTS roles(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 name VARCHAR(50) UNIQUE NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS trade(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 code VARCHAR(50) UNIQUE NOT NULL,
 name VARCHAR(50) UNIQUE NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 role_id UUID REFERENCES roles(id),
 first_name VARCHAR(100) NOT NULL,
 last_name VARCHAR(100) NOT NULL,
 email VARCHAR(255) UNIQUE NOT NULL,
 password_hash TEXT NOT NULL,
 is_active BOOLEAN DEFAULT TRUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS academic_years(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 name VARCHAR(50) UNIQUE NOT NULL,
 start_date DATE NOT NULL,
 end_date DATE NOT NULL,
 is_current BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS terms(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 academic_year_id UUID REFERENCES academic_years(id) ON DELETE CASCADE,
 name VARCHAR(50) NOT NULL,
 start_date DATE,
 end_date DATE,
 is_current BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS classes(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 name VARCHAR(100) NOT NULL,
 level VARCHAR(50),
 capacity INT NOT NULL
);

CREATE TABLE IF NOT EXISTS admission_sequences (
    id SERIAL PRIMARY KEY,
    admission_year INT UNIQUE NOT NULL,
    last_number INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS students(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 admission_no VARCHAR(50) UNIQUE NOT NULL,
 class_id UUID REFERENCES classes(id),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 first_name VARCHAR(100) NOT NULL,
 last_name VARCHAR(100) NOT NULL,
 email VARCHAR(255) UNIQUE,
 is_active BOOLEAN DEFAULT TRUE,
 gender VARCHAR(20),
 country VARCHAR(50),
 nationality VARCHAR(30) NOT NULL,
 phone VARCHAR(20),
 date_of_birth DATE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subjects(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
 code VARCHAR(20) UNIQUE,
 name VARCHAR(100) NOT NULL,
 weight NUMERIC(6,2) NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS teachers(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 user_id UUID REFERENCES users(id) UNIQUE
);

CREATE TABLE IF NOT EXISTS teacher_subjects(
 teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
 subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 class_id UUID REFERENCES classes(id),
 PRIMARY KEY(teacher_id,subject_id,class_id)
);

CREATE TABLE IF NOT EXISTS assessments(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
 subject_id UUID REFERENCES subjects(id),
 term_id UUID REFERENCES terms(id),
 title VARCHAR(150),
 total_marks NUMERIC(6,2)
);

CREATE TABLE IF NOT EXISTS grading_system(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 grade VARCHAR(5),
 min_mark NUMERIC(5,2),
 max_mark NUMERIC(5,2),
 remarks VARCHAR(140)
);

CREATE TABLE IF NOT EXISTS marks(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
 assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
 student_id UUID REFERENCES students(id) ON DELETE CASCADE,
 marks NUMERIC(6,2) NOT NULL,
 status VARCHAR(30) DEFAULT 'draft',
 submitted_by UUID,
 submitted_at TIMESTAMP,
 verified_by UUID,
 verified_at TIMESTAMP,
 rejected_by UUID,
 rejected_at TIMESTAMP,
 rejection_reason TEXT
);

CREATE TABLE IF NOT EXISTS attendance(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 student_id UUID REFERENCES students(id) ON DELETE CASCADE,
 teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
 class_id UUID REFERENCES classes(id),
 term_id UUID REFERENCES terms(id),
 subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
 attendance_date DATE NOT NULL,
 status attendance_status NOT NULL,
 UNIQUE(student_id,attendance_date)
);

CREATE TABLE IF NOT EXISTS report_cards(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID REFERENCES students(id),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 term_id UUID REFERENCES terms(id),
 total_marks NUMERIC(10,2),
 average NUMERIC(5,2),
 position INTEGER,
 teacher_comment TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_promotions(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 trade_id UUID REFERENCES trade(id) ON DELETE CASCADE,
 student_id UUID REFERENCES students(id),
 from_class UUID REFERENCES classes(id),
 to_class UUID REFERENCES classes(id),
 academic_year_id UUID REFERENCES academic_years(id),
 status VARCHAR(30),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS database_backups(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT,
    backup_type VARCHAR(50) DEFAULT 'DAILY',
    status VARCHAR(30) DEFAULT 'COMPLETED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_students_adm ON students(admission_no);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date);

-- ============================================================
-- TIMETABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS timetables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id),
  teacher_id UUID REFERENCES teachers(id),
  classroom_id UUID REFERENCES classrooms(id),
  academic_year_id UUID REFERENCES academic_years(id),
  term_id UUID REFERENCES terms(id),
  day_of_week VARCHAR(20) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- ADDITIONAL INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_marks_status ON marks(status);
CREATE INDEX IF NOT EXISTS idx_timetable_class ON timetables(class_id, academic_year_id, term_id);


CREATE TABLE IF NOT EXISTS file_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50),
  file_size INTEGER,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


DO $$ BEGIN
    ALTER TABLE attendance ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- Add created_at to assessments
DO $$ BEGIN
    ALTER TABLE assessments ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- Unique constraint for marks upsert (only if it doesn't exist)
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'marks_assessment_student_unique'
    ) THEN
        ALTER TABLE marks ADD CONSTRAINT marks_assessment_student_unique UNIQUE (assessment_id, student_id);
    END IF;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Make nationality nullable
DO $$ BEGIN
    ALTER TABLE students ALTER COLUMN nationality DROP NOT NULL;
EXCEPTION WHEN undefined_column THEN NULL; WHEN undefined_table THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS teacher_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Teacher Information
    teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,

    -- Academic Period
    academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
    term_id UUID NOT NULL REFERENCES terms(id) ON DELETE CASCADE,

    -- Teaching Assignment
    class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
    subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
    trade_id UUID REFERENCES trade(id) ON DELETE SET NULL,

    -- Student Performance
    total_students INTEGER DEFAULT 0,
    students_passed INTEGER DEFAULT 0,
    students_failed INTEGER DEFAULT 0,
    avg_student_marks NUMERIC(5,2) DEFAULT 0.00,
    highest_mark NUMERIC(5,2) DEFAULT 0.00,
    lowest_mark NUMERIC(5,2) DEFAULT 0.00,
    pass_rate NUMERIC(5,2) DEFAULT 0.00,

    -- Teacher Performance Metrics
    attendance_rate NUMERIC(5,2) DEFAULT 0.00,
    punctuality_rate NUMERIC(5,2) DEFAULT 0.00,
    completion_rate NUMERIC(5,2) DEFAULT 0.00,
    lesson_completion_rate NUMERIC(5,2) DEFAULT 0.00,
    syllabus_completion_rate NUMERIC(5,2) DEFAULT 0.00,
    assignment_completion_rate NUMERIC(5,2) DEFAULT 0.00,

    -- Evaluation Scores
    classroom_management_score NUMERIC(5,2) DEFAULT 0.00,
    student_feedback_score NUMERIC(5,2) DEFAULT 0.00,
    principal_score NUMERIC(5,2) DEFAULT 0.00,
    hod_score NUMERIC(5,2) DEFAULT 0.00,

    -- AI Evaluation
    ai_performance_score NUMERIC(5,2) DEFAULT 0.00,

    -- Final Evaluation
    overall_score NUMERIC(5,2) DEFAULT 0.00,

    rating VARCHAR(20) CHECK (
        rating IN (
            'Excellent',
            'Very Good',
            'Good',
            'Average',
            'Poor',
            'Needs Improvement'
        )
    ),

    remarks TEXT,

    reviewed_by UUID REFERENCES users(id),

    review_date DATE DEFAULT CURRENT_DATE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_teacher_performance UNIQUE (
        teacher_id,
        academic_year_id,
        term_id,
        class_id,
        subject_id
    )
);
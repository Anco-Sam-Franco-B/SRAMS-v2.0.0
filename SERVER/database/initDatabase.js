import fs from "fs/promises";
import path from "path";
import pool from "../config/db.js";
import logger from "../config/logger.js";

// ============================================================
// ensureColumns — adds missing columns/tables so the app can
// start cleanly against an older database.
// Each statement is wrapped in a DO block so a "column already
// exists" (or "table already exists") error is silently skipped.
// ============================================================
async function ensureColumns() {
    const additions = [
        // ── users: auth / security columns ──
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN verification_token TEXT; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN email_verified BOOLEAN DEFAULT FALSE; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN reset_token TEXT; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN reset_token_expires TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN login_attempts INTEGER DEFAULT 0; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN locked_until TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN two_factor_enabled BOOLEAN DEFAULT FALSE; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN two_factor_secret TEXT; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN two_factor_method VARCHAR(50); EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN password_changed_at TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN phone VARCHAR(20); EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE users ADD COLUMN avatar_url TEXT; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,

        // ── students: PIN + user link columns ──
        `DO $$ BEGIN ALTER TABLE students ADD COLUMN pin_hash TEXT; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE students ADD COLUMN pin_attempts INTEGER DEFAULT 0; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE students ADD COLUMN pin_locked_until TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE students ADD COLUMN user_id UUID REFERENCES users(id); EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE students ADD COLUMN pin_changed_at TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,

        // ── teachers: employee number ──
        `DO $$ BEGIN ALTER TABLE teachers ADD COLUMN employee_no VARCHAR(50); EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,

        // ── marks: workflow status columns ──
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN status VARCHAR(30) DEFAULT 'draft'; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN submitted_by UUID; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN submitted_at TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN verified_by UUID; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN verified_at TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN rejected_by UUID; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN rejected_at TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE marks ADD COLUMN rejection_reason TEXT; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,

        // ── report_cards: grade / division / GPA / publish columns ──
        `DO $$ BEGIN ALTER TABLE report_cards ADD COLUMN grade VARCHAR(5); EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE report_cards ADD COLUMN division VARCHAR(50); EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE report_cards ADD COLUMN gpa NUMERIC(3,2); EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE report_cards ADD COLUMN head_teacher_comment TEXT; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE report_cards ADD COLUMN published BOOLEAN DEFAULT FALSE; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,
        `DO $$ BEGIN ALTER TABLE report_cards ADD COLUMN published_at TIMESTAMP; EXCEPTION WHEN duplicate_column THEN NULL; END $$;`,

        // ── classrooms table ──
        `CREATE TABLE IF NOT EXISTS classrooms (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(100) NOT NULL,
            code VARCHAR(20) UNIQUE,
            capacity INT DEFAULT 40,
            building VARCHAR(100),
            room_type VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`,

        // ── user_sessions table ──
        `CREATE TABLE IF NOT EXISTS user_sessions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES users(id) ON DELETE CASCADE,
            refresh_token TEXT NOT NULL,
            device_info TEXT,
            ip_address VARCHAR(45),
            is_active BOOLEAN DEFAULT TRUE,
            expires_at TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`,

        // ── otp_codes table ──
        `CREATE TABLE IF NOT EXISTS otp_codes (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES users(id) ON DELETE CASCADE,
            code VARCHAR(10) NOT NULL,
            type VARCHAR(30) DEFAULT 'login',
            used BOOLEAN DEFAULT FALSE,
            expires_at TIMESTAMP NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`,

        // ── school_profile table ──
        `CREATE TABLE IF NOT EXISTS school_profile (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(200),
            address TEXT,
            phone VARCHAR(20),
            email VARCHAR(255),
            logo_url TEXT,
            motto TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`,

        // ── password_history table ──
        `CREATE TABLE IF NOT EXISTS password_history (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES users(id) ON DELETE CASCADE,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`,

        // ── audit_logs table ──
        `CREATE TABLE IF NOT EXISTS audit_logs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES users(id) ON DELETE SET NULL,
            action VARCHAR(100) NOT NULL,
            entity_type VARCHAR(50),
            entity_id UUID,
            old_value JSONB,
            new_value JSONB,
            ip_address VARCHAR(45),
            user_agent TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`,

        // ── notifications table ──
        `CREATE TABLE IF NOT EXISTS notifications (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID REFERENCES users(id) ON DELETE CASCADE,
            type VARCHAR(50) NOT NULL,
            title VARCHAR(200) NOT NULL,
            message TEXT,
            data JSONB,
            read_at TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`,
    ];

    for (const sql of additions) {
        await pool.query(sql);
    }

    // ── Seed default roles ──
    const defaultRoles = ['Admin', 'Teacher', 'Class Teacher', 'Student', 'Visitor'];
    for (const roleName of defaultRoles) {
        await pool.query(
            `INSERT INTO roles (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
            [roleName]
        );
    }

    // ── Seed admin user if none exists ──
    const adminCheck = await pool.query(
        `SELECT id FROM users WHERE email = $1`,
        [process.env.ADMIN_EMAIL || 'admin@srams.com']
    );
    if (adminCheck.rows.length === 0) {
        const bcrypt = await import('bcrypt');
        const adminRoleId = await pool.query(`SELECT id FROM roles WHERE name = 'Admin'`);
        if (adminRoleId.rows.length > 0) {
            const hash = await bcrypt.default.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12);
            await pool.query(
                `INSERT INTO users (role_id, first_name, last_name, email, password_hash, email_verified)
                 VALUES ($1, 'System', 'Administrator', $2, $3, true)`,
                [adminRoleId.rows[0].id, process.env.ADMIN_EMAIL || 'admin@srams.com', hash]
            );
            logger.info("Admin user seeded.");
        }
    }
}

export async function initializeDatabase() {
    try {
        logger.info("======================================");
        logger.info("Initializing database...");
        logger.info("======================================");

        // Check database connection
        logger.info("Checking database connection...");
        await pool.query("SELECT NOW()");
        logger.info("Database connected successfully.");

        const databaseDir = path.join(process.cwd(), "database");

        // --------------------------------------------------
        // Create prerequisite tables that schema.sql depends on
        // (classrooms is referenced by timetables FK)
        // --------------------------------------------------
        logger.info("Creating prerequisite tables...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS classrooms (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(100) NOT NULL,
                code VARCHAR(20) UNIQUE,
                capacity INT DEFAULT 40,
                building VARCHAR(100),
                room_type VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        logger.info("Prerequisite tables ready.");

        // --------------------------------------------------
        // Run schema.sql first (creates all base tables)
        // --------------------------------------------------
        logger.info("Loading database schema...");

        const schemaPath = path.join(databaseDir, "schema.sql");
        const schemaSQL = await fs.readFile(schemaPath, "utf8");

        await pool.query(schemaSQL);

        logger.info("Schema loaded successfully.");

        // --------------------------------------------------
        // Run all procedures_*.sql files
        // --------------------------------------------------
        logger.info("Searching for procedure files...");

        const files = await fs.readdir(databaseDir);

        const procedureFiles = files
            .filter(
                (file) =>
                    file.startsWith("procedures_") &&
                    file.endsWith(".sql")
            )
            .sort();

        if (procedureFiles.length === 0) {
            logger.info("No procedure files found.");
        } else {
            logger.info(
                `Found ${procedureFiles.length} procedure file(s).`
            );

            for (const file of procedureFiles) {
                logger.info(`Executing ${file}...`);

                const sql = await fs.readFile(
                    path.join(databaseDir, file),
                    "utf8"
                );

                await pool.query(sql);

                logger.info(`${file} executed successfully.`);
            }
        }

        // --------------------------------------------------
        // Ensure additional columns/tables exist (ALTER TABLE IF)
        // Runs AFTER schema.sql so base tables are present
        // --------------------------------------------------
        logger.info("Ensuring required columns...");
        await ensureColumns();
        logger.info("All required columns verified.");

        logger.info("======================================");
        logger.info("Database initialized successfully.");
        logger.info("======================================");
    } catch (error) {
        logger.error("======================================");
        logger.error("Database initialization failed.");
        logger.error(error.message);
        logger.error("======================================");

        throw error;
    }
}

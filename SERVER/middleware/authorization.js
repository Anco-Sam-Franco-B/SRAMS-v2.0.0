import pool from "../config/db.js";

export const isAdmin = async (req, res, next) => {
    try {
        const { rows } = await pool.query(
            `SELECT r.name FROM users u
             LEFT JOIN roles r ON u.role_id = r.id
             WHERE u.id = $1`,
            [req.user.id]
        );

        if (rows.length === 0 || rows[0].name !== "Admin") {
            return res.status(403).json({ error: "Admin access required" });
        }

        next();
    } catch (error) {
        res.status(500).json({ error: "Authorization check failed" });
    }
};

export const isTeacher = async (req, res, next) => {
    try {
        const { rows } = await pool.query(
            `SELECT r.name FROM users u
             LEFT JOIN roles r ON u.role_id = r.id
             WHERE u.id = $1`,
            [req.user.id]
        );

        const allowed = ["Admin", "Teacher", "Class Teacher"];
        if (rows.length === 0 || !allowed.includes(rows[0].name)) {
            return res.status(403).json({ error: "Teacher access required" });
        }

        next();
    } catch (error) {
        res.status(500).json({ error: "Authorization check failed" });
    }
};

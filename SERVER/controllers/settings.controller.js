import pool from '../config/db.js';
import logger from '../config/logger.js';

export const getSchoolProfile = async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM school_profile ORDER BY created_at DESC LIMIT 1');
        if (rows.length === 0) {
            return res.status(200).json({ data: null });
        }
        res.status(200).json({ data: rows[0] });
    } catch (error) {
        logger.error(`Error fetching school profile: ${error.message}`);
        res.status(500).json({ error: 'Failed to fetch school profile' });
    }
};

export const updateSchoolProfile = async (req, res) => {
    try {
        const { name, address, phone, email, logo_url, motto } = req.body;

        // Check if profile exists
        const existing = await pool.query('SELECT id FROM school_profile LIMIT 1');

        if (existing.rows.length === 0) {
            // Create new profile
            const { rows } = await pool.query(
                `INSERT INTO school_profile (name, address, phone, email, logo_url, motto)
                 VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
                [name, address, phone, email, logo_url, motto]
            );
            res.status(201).json({ data: rows[0], message: 'School profile created' });
        } else {
            // Update existing profile
            const { rows } = await pool.query(
                `UPDATE school_profile
                 SET name = $1, address = $2, phone = $3, email = $4, logo_url = $5, motto = $6
                 WHERE id = $7 RETURNING *`,
                [name, address, phone, email, logo_url, motto, existing.rows[0].id]
            );
            res.status(200).json({ data: rows[0], message: 'School profile updated' });
        }
    } catch (error) {
        logger.error(`Error updating school profile: ${error.message}`);
        res.status(500).json({ error: 'Failed to update school profile' });
    }
};
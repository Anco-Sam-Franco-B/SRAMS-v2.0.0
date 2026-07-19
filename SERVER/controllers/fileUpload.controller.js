import fs from "fs/promises";
import path from "path";
import pool from "../config/db.js";
import logger from "../config/logger.js";

// ==========================================
// Upload File
// ==========================================
export const upload = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded.",
            });
        }

        const { entityType, entityId } = req.params;

        // Get relative path from uploads directory (not full system path)
        const uploadDir = path.join(process.cwd(), "uploads");
        const relativePath = path.relative(uploadDir, req.file.path).replace(/\\/g, "/");
        const fileUrl = `uploads/${relativePath}`;

        const { rows } = await pool.query(
            `
            INSERT INTO file_uploads (
                entity_type,
                entity_id,
                file_name,
                file_url,
                file_type,
                file_size,
                uploaded_by
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7)
            RETURNING *
            `,
            [
                entityType,
                entityId,
                req.file.filename,
                fileUrl,
                req.file.mimetype,
                req.file.size,
                req.user.id,
            ]
        );

        res.status(201).json({
            success: true,
            message: "File uploaded successfully.",
            data: rows[0],
        });
    } catch (error) {
        logger.error("Upload failed", {
            error: error.message,
        });

        res.status(500).json({
            success: false,
            message: "Failed to upload file.",
        });
    }
};

// ==========================================
// Get Files
// ==========================================
export const getFiles = async (req, res) => {
    try {
        const { entityType, entityId } = req.params;

        const { rows } = await pool.query(
            `
            SELECT *
            FROM file_uploads
            WHERE entity_type = $1
            AND entity_id = $2
            ORDER BY created_at DESC
            `,
            [entityType, entityId]
        );

        res.json({
            success: true,
            data: rows,
        });
    } catch (error) {
        logger.error("Fetch files failed", {
            error: error.message,
        });

        res.status(500).json({
            success: false,
            message: "Failed to fetch files.",
        });
    }
};

// ==========================================
// Delete File
// ==========================================
export const deleteFile = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Check if file exists and user has permission (uploader or admin)
        const fileCheck = await pool.query(
            `SELECT * FROM file_uploads WHERE id = $1`,
            [id]
        );

        if (fileCheck.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "File not found.",
            });
        }

        const file = fileCheck.rows[0];

        // Check if user is the uploader or an admin
        if (file.uploaded_by !== userId) {
            const adminCheck = await pool.query(
                `SELECT r.name FROM users u
                 LEFT JOIN roles r ON u.role_id = r.id
                 WHERE u.id = $1`,
                [userId]
            );
            if (adminCheck.rows.length === 0 || adminCheck.rows[0].name !== 'Admin') {
                return res.status(403).json({
                    success: false,
                    message: "You don't have permission to delete this file.",
                });
            }
        }

        // Delete from database
        await pool.query(`DELETE FROM file_uploads WHERE id = $1`, [id]);

        // Delete physical file
        try {
            const filePath = path.join(process.cwd(), file.file_url);
            await fs.unlink(filePath);
        } catch (err) {
            logger.warn(`Could not delete file: ${err.message}`);
        }

        res.json({
            success: true,
            message: "File deleted successfully.",
        });
    } catch (error) {
        logger.error("Delete failed", {
            error: error.message,
        });

        res.status(500).json({
            success: false,
            message: "Failed to delete file.",
        });
    }
};
import pool from "../config/db.js";
import logger from "../config/logger.js";

export const logAudit = async (userId, action, entityType, entityId, oldValue, newValue, req) => {
    try {
        await pool.query(
            `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_value, new_value, ip_address, user_agent)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                userId,
                action,
                entityType || null,
                entityId || null,
                oldValue ? JSON.stringify(oldValue) : null,
                newValue ? JSON.stringify(newValue) : null,
                req?.ip || null,
                req?.headers?.['user-agent'] || null,
            ]
        );
    } catch (error) {
        logger.warn("Audit log failed", { error: error.message });
    }
};

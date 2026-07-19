import pool from '../config/db.js';
import logger from '../config/logger.js';

class NotificationService {
    constructor() {
        this.io = null;
    }

    setSocketIO(io) {
        this.io = io;
    }

    async createNotification(userId, type, title, message, data = null) {
        try {
            const { rows } = await pool.query(
                `INSERT INTO notifications (user_id, type, title, message, data)
                 VALUES ($1, $2, $3, $4, $5) RETURNING *`,
                [userId, type, title, message, data ? JSON.stringify(data) : null]
            );

            const notification = rows[0];

            // Emit to user's socket if connected
            if (this.io) {
                this.io.to(`user:${userId}`).emit('notification:new', notification);
            }

            return notification;
        } catch (error) {
            logger.error('Failed to create notification:', error);
            throw error;
        }
    }

    async createBulkNotifications(userIds, type, title, message, data = null) {
        try {
            const notifications = [];
            for (const userId of userIds) {
                const notification = await this.createNotification(userId, type, title, message, data);
                notifications.push(notification);
            }
            return notifications;
        } catch (error) {
            logger.error('Failed to create bulk notifications:', error);
            throw error;
        }
    }

    async markAsRead(notificationId, userId) {
        try {
            const { rows } = await pool.query(
                `UPDATE notifications SET read_at = CURRENT_TIMESTAMP
                 WHERE id = $1 AND user_id = $2 RETURNING *`,
                [notificationId, userId]
            );

            if (rows.length > 0 && this.io) {
                this.io.to(`user:${userId}`).emit('notification:read', { id: notificationId });
            }

            return rows[0];
        } catch (error) {
            logger.error('Failed to mark notification as read:', error);
            throw error;
        }
    }

    async markAllAsRead(userId) {
        try {
            await pool.query(
                `UPDATE notifications SET read_at = CURRENT_TIMESTAMP
                 WHERE user_id = $1 AND read_at IS NULL`,
                [userId]
            );

            if (this.io) {
                this.io.to(`user:${userId}`).emit('notification:read:all');
            }

            return true;
        } catch (error) {
            logger.error('Failed to mark all notifications as read:', error);
            throw error;
        }
    }

    async getNotifications(userId, page = 1, limit = 20) {
        try {
            const offset = (page - 1) * limit;

            const [notifications, countResult] = await Promise.all([
                pool.query(
                    `SELECT * FROM notifications
                     WHERE user_id = $1
                     ORDER BY created_at DESC
                     LIMIT $2 OFFSET $3`,
                    [userId, limit, offset]
                ),
                pool.query(
                    `SELECT COUNT(*) FROM notifications WHERE user_id = $1`,
                    [userId]
                )
            ]);

            const total = parseInt(countResult.rows[0].count);
            const unreadResult = await pool.query(
                `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read_at IS NULL`,
                [userId]
            );

            return {
                data: notifications.rows,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                },
                unreadCount: parseInt(unreadResult.rows[0].count)
            };
        } catch (error) {
            logger.error('Failed to get notifications:', error);
            throw error;
        }
    }

    async getUnreadCount(userId) {
        try {
            const { rows } = await pool.query(
                `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read_at IS NULL`,
                [userId]
            );
            return parseInt(rows[0].count);
        } catch (error) {
            logger.error('Failed to get unread count:', error);
            throw error;
        }
    }

    // Notification triggers for academic events
    async notifyReportCardPublished(studentId, termName) {
        try {
            const { rows: student } = await pool.query(
                `SELECT s.id, s.user_id, s.first_name, s.last_name
                 FROM students s WHERE s.id = $1`,
                [studentId]
            );

            if (student.length > 0 && student[0].user_id) {
                await this.createNotification(
                    student[0].user_id,
                    'report_card',
                    'Report Card Published',
                    `Your report card for ${termName} has been published`,
                    { studentId, termName }
                );
            }
        } catch (error) {
            logger.error('Failed to notify report card published:', error);
        }
    }

    async notifyMarksEntered(studentId, assessmentTitle) {
        try {
            const { rows: student } = await pool.query(
                `SELECT s.id, s.user_id, s.first_name, s.last_name
                 FROM students s WHERE s.id = $1`,
                [studentId]
            );

            if (student.length > 0 && student[0].user_id) {
                await this.createNotification(
                    student[0].user_id,
                    'marks',
                    'Marks Entered',
                    `Your marks for "${assessmentTitle}" have been entered`,
                    { studentId, assessmentTitle }
                );
            }
        } catch (error) {
            logger.error('Failed to notify marks entered:', error);
        }
    }

    async notifyAttendanceAlert(studentId, status, date) {
        try {
            const { rows: student } = await pool.query(
                `SELECT s.id, s.user_id, s.first_name, s.last_name
                 FROM students s WHERE s.id = $1`,
                [studentId]
            );

            if (student.length > 0 && student[0].user_id) {
                await this.createNotification(
                    student[0].user_id,
                    'attendance',
                    'Attendance Alert',
                    `You were marked as ${status} on ${date}`,
                    { studentId, status, date }
                );
            }
        } catch (error) {
            logger.error('Failed to notify attendance alert:', error);
        }
    }
}

export default new NotificationService();
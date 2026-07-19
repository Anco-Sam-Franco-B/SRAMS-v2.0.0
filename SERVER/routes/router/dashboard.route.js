import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin, isTeacher } from '../../middleware/authorization.js';
import { getAdminStats, getTeacherStats, getStudentStats } from '../../controllers/dashboard.controller.js';

const router = express.Router();

/**
 * @swagger
 * /dashboard/admin:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get admin dashboard statistics
 *     operationId: getAdminStats
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     stats:
 *                       type: object
 *                       properties:
 *                         students: { type: integer }
 *                         teachers: { type: integer }
 *                         classes: { type: integer }
 *                         subjects: { type: integer }
 *                         assessments: { type: integer }
 *                     recentActivity:
 *                       type: object
 *                       properties:
 *                         students: { type: array, items: { type: object } }
 *                         teachers: { type: array, items: { type: object } }
 *                         assessments: { type: array, items: { type: object } }
 *       500:
 *         description: Failed to fetch admin stats
 */
router.get('/admin', authenticate, isAdmin, getAdminStats);

/**
 * @swagger
 * /dashboard/teacher:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get teacher dashboard statistics
 *     operationId: getTeacherStats
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Teacher dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     stats:
 *                       type: object
 *                       properties:
 *                         classes: { type: integer }
 *                         subjects: { type: integer }
 *                         students: { type: integer }
 *                         pendingAttendance: { type: integer }
 *       500:
 *         description: Failed to fetch teacher stats
 */
router.get('/teacher', authenticate, isTeacher, getTeacherStats);

/**
 * @swagger
 * /dashboard/student:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get student dashboard statistics
 *     operationId: getStudentStats
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     stats:
 *                       type: object
 *                       properties:
 *                         average: { type: number }
 *                         attendancePercentage: { type: number }
 *                         position: { type: integer, nullable: true }
 *                         totalSubjects: { type: integer }
 *       500:
 *         description: Failed to fetch student stats
 */
router.get('/student', authenticate, getStudentStats);

export default router;

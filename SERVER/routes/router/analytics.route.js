import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import * as controller from '../../controllers/analytics.controller.js';

const router = express.Router();

/**
 * @swagger
 * /analytics/performance:
 *   get:
 *     tags: [Analytics]
 *     summary: Get academic performance analytics by subject
 *     operationId: getPerformanceAnalytics
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: term_id
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Performance analytics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       subject_name: { type: string }
 *                       subject_code: { type: string }
 *                       average: { type: number }
 *                       total_entries: { type: integer }
 *                       pass_count: { type: integer }
 *                       pass_rate: { type: number }
 *       500:
 *         description: Failed to fetch performance data
 */
router.get('/performance', authenticate, isAdmin, controller.getPerformance);

/**
 * @swagger
 * /analytics/attendance-trends:
 *   get:
 *     tags: [Analytics]
 *     summary: Get attendance trends over time
 *     operationId: getAttendanceTrends
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: term_id
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Attendance trends
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date: { type: string, example: "2026-03-15" }
 *                       present: { type: integer }
 *                       absent: { type: integer }
 *                       late: { type: integer }
 *                       total: { type: integer }
 *       500:
 *         description: Failed to fetch attendance trends
 */
router.get('/attendance-trends', authenticate, isAdmin, controller.getAttendanceTrends);

/**
 * @swagger
 * /analytics/subject-analysis:
 *   get:
 *     tags: [Analytics]
 *     summary: Get detailed subject analysis
 *     operationId: getSubjectAnalysis
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subject analysis
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       subject_name: { type: string }
 *                       subject_code: { type: string }
 *                       avg_marks: { type: number }
 *                       min_marks: { type: number }
 *                       max_marks: { type: number }
 *                       student_count: { type: integer }
 *                       teacher_count: { type: integer }
 *       500:
 *         description: Failed to fetch subject analysis
 */
router.get('/subject-analysis', authenticate, isAdmin, controller.getSubjectAnalysis);

/**
 * @swagger
 * /analytics/teacher-performance:
 *   get:
 *     tags: [Analytics]
 *     summary: Get teacher performance analytics
 *     operationId: getTeacherPerformanceAnalytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Teacher performance data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       teacher_name: { type: string }
 *                       employee_no: { type: string }
 *                       trade_name: { type: string }
 *                       avg_student_marks: { type: number }
 *                       subjects_taught: { type: integer }
 *                       classes_taught: { type: integer }
 *       500:
 *         description: Failed to fetch teacher performance
 */
router.get('/teacher-performance', authenticate, isAdmin, controller.getTeacherPerformance);

export default router;

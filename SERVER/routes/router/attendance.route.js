import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateAttendance } from '../../controllers/validation.js';
import { getAll, markAttendance, getAttendanceByClass, getStudentAttendance, getAttendanceReport } from '../../controllers/attendance.controller.js';

const router = express.Router();

/**
 * @swagger
 * /attendance:
 *   get:
 *     tags: [Attendance]
 *     summary: Get all attendance records
 *     operationId: getAllAttendance
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: student_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: class_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: subject_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: term_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: start_date
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: end_date
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: List of attendance records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Attendance'
 *       500:
 *         description: Failed to fetch attendance
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /attendance/mark:
 *   post:
 *     tags: [Attendance]
 *     summary: Mark attendance in bulk
 *     operationId: markAttendance
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [attendance]
 *             properties:
 *               attendance:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [student_id, teacher_id, class_id, term_id, subject_id, trade_id, attendance_date, status]
 *                   properties:
 *                     student_id: { type: string, format: uuid }
 *                     teacher_id: { type: string, format: uuid }
 *                     class_id: { type: string, format: uuid }
 *                     term_id: { type: string, format: uuid }
 *                     subject_id: { type: string, format: uuid }
 *                     trade_id: { type: string, format: uuid }
 *                     attendance_date: { type: string, format: date }
 *                     status: { $ref: '#/components/schemas/AttendanceStatus' }
 *     responses:
 *       201:
 *         description: Attendance marked
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     count: { type: integer }
 *                 message: { type: string }
 *       500:
 *         description: Failed to mark attendance
 */
router.post('/mark', authenticate, isAdmin, validateAttendance, markAttendance);

/**
 * @swagger
 * /attendance/class/{classId}:
 *   get:
 *     tags: [Attendance]
 *     summary: Get attendance by class
 *     operationId: getAttendanceByClass
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: subject_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: term_id
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Class attendance records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Attendance'
 *       500:
 *         description: Failed to fetch attendance by class
 */
router.get('/class/:classId', authenticate, getAttendanceByClass);

/**
 * @swagger
 * /attendance/student/{id}:
 *   get:
 *     tags: [Attendance]
 *     summary: Get attendance for a specific student
 *     operationId: getStudentAttendance
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Student ID
 *       - in: query
 *         name: start_date
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: end_date
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Student attendance records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Attendance'
 *       500:
 *         description: Failed to fetch student attendance
 */
router.get('/student/:id', authenticate, getStudentAttendance);

/**
 * @swagger
 * /attendance/report:
 *   get:
 *     tags: [Attendance]
 *     summary: Get attendance report
 *     operationId: getAttendanceReport
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: class_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: term_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Attendance report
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
 *                       id: { type: string, format: uuid }
 *                       first_name: { type: string }
 *                       last_name: { type: string }
 *                       admission_no: { type: string }
 *                       present_count: { type: integer }
 *                       absent_count: { type: integer }
 *                       late_count: { type: integer }
 *                       total_days: { type: integer }
 *       500:
 *         description: Failed to fetch attendance report
 */
router.get('/report', authenticate, getAttendanceReport);

export default router;

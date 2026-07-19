import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateMark } from '../../controllers/validation.js';
import {
  getAll, enterMarks, getMarksByAssessment, getStudentMarks,
  submitMarks, verifyMarks, rejectMarks, editRejectedMarks, getWorkflowStatus
} from '../../controllers/mark.controller.js';

const router = express.Router();

/**
 * @swagger
 * /marks:
 *   get:
 *     tags: [Marks]
 *     summary: Get all marks
 *     operationId: getAllMarks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: assessment_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: student_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: status
 *         schema: { $ref: '#/components/schemas/MarkStatus' }
 *     responses:
 *       200:
 *         description: List of marks
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Mark'
 *       500:
 *         description: Failed to fetch marks
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /marks/enter:
 *   post:
 *     tags: [Marks]
 *     summary: Enter marks in bulk (upsert)
 *     operationId: enterMarks
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [marks]
 *             properties:
 *               marks:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [student_id, assessment_id, marks, trade_id, teacher_id]
 *                   properties:
 *                     student_id: { type: string, format: uuid }
 *                     assessment_id: { type: string, format: uuid }
 *                     marks: { type: number, example: 85 }
 *                     trade_id: { type: string, format: uuid }
 *                     teacher_id: { type: string, format: uuid }
 *     responses:
 *       201:
 *         description: Marks entered successfully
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
 *         description: Failed to enter marks
 */
router.post('/enter', authenticate, enterMarks);

/**
 * @swagger
 * /marks/assessment/{id}:
 *   get:
 *     tags: [Marks]
 *     summary: Get marks by assessment ID
 *     operationId: getMarksByAssessment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Assessment ID
 *     responses:
 *       200:
 *         description: Marks for the assessment
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Mark'
 *       500:
 *         description: Failed to fetch marks
 */
router.get('/assessment/:id', authenticate, getMarksByAssessment);

/**
 * @swagger
 * /marks/student/{id}:
 *   get:
 *     tags: [Marks]
 *     summary: Get all marks for a student
 *     operationId: getStudentMarks
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student's marks
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/Mark'
 *                       - type: object
 *                         properties:
 *                           assessment_title: { type: string }
 *                           total_marks: { type: number }
 *                           subject_name: { type: string }
 *       500:
 *         description: Failed to fetch student marks
 */
router.get('/student/:id', authenticate, getStudentMarks);

/**
 * @swagger
 * /marks/submit:
 *   post:
 *     tags: [Marks]
 *     summary: Submit marks for verification (Teacher workflow)
 *     operationId: submitMarks
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [assessment_id]
 *             properties:
 *               assessment_id: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Marks submitted for verification
 *       400:
 *         description: assessment_id required or no draft marks found
 *       500:
 *         description: Failed to submit marks
 */
router.post('/submit', authenticate, submitMarks);

/**
 * @swagger
 * /marks/workflow/{assessmentId}:
 *   get:
 *     tags: [Marks]
 *     summary: Get marks workflow status for an assessment
 *     operationId: getMarksWorkflowStatus
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assessmentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Workflow status breakdown
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     workflow:
 *                       type: object
 *                       properties:
 *                         draft: { type: integer }
 *                         submitted: { type: integer }
 *                         verified: { type: integer }
 *                         dos_approved: { type: integer }
 *                         head_approved: { type: integer }
 *                         locked: { type: integer }
 *                     total: { type: integer }
 *                     currentStep: { type: string }
 *       500:
 *         description: Failed to get workflow status
 */
router.get('/workflow/:assessmentId', authenticate, getWorkflowStatus);

// ============================================================
// MARKS WORKFLOW — VERIFY (Admin)
// ============================================================
router.post('/verify', authenticate, verifyMarks);

// ============================================================
// MARKS WORKFLOW — REJECT (Admin) — sends back to teacher
// ============================================================
router.post('/reject', authenticate, rejectMarks);

// ============================================================
// MARKS WORKFLOW — EDIT REJECTED MARKS (Teacher)
// ============================================================
router.post('/edit-rejected', authenticate, editRejectedMarks);

export default router;

import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import * as controller from '../../controllers/teacherPerformance.controller.js';

const router = express.Router();

/**
 * @swagger
 * /teacher-performance:
 *   get:
 *     tags: [Teacher Performance]
 *     summary: Get all teacher performance records
 *     operationId: getAllTeacherPerformance
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: teacher_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: academic_year_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: term_id
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Teacher performance records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TeacherPerformance'
 *       500:
 *         description: Failed to fetch teacher performance
 */
router.get('/', authenticate, controller.getAll);

/**
 * @swagger
 * /teacher-performance:
 *   post:
 *     tags: [Teacher Performance]
 *     summary: Create a teacher performance record
 *     operationId: createTeacherPerformance
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [teacher_id, academic_year_id, term_id]
 *             properties:
 *               teacher_id: { type: string, format: uuid }
 *               academic_year_id: { type: string, format: uuid }
 *               term_id: { type: string, format: uuid }
 *               avg_student_marks: { type: number, example: 75.5 }
 *               attendance_rate: { type: number, example: 90.0 }
 *               completion_rate: { type: number, example: 85.0 }
 *               rating: { $ref: '#/components/schemas/TeacherRating' }
 *     responses:
 *       201:
 *         description: Performance record created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/TeacherPerformance'
 *       500:
 *         description: Failed to create teacher performance
 */
router.post('/', authenticate, isAdmin, controller.create);

/**
 * @swagger
 * /teacher-performance/{id}:
 *   put:
 *     tags: [Teacher Performance]
 *     summary: Update a teacher performance record
 *     operationId: updateTeacherPerformance
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               avg_student_marks: { type: number }
 *               attendance_rate: { type: number }
 *               completion_rate: { type: number }
 *               rating: { $ref: '#/components/schemas/TeacherRating' }
 *     responses:
 *       200:
 *         description: Performance record updated
 *       404:
 *         description: Performance record not found
 *       500:
 *         description: Failed to update teacher performance
 */
router.put('/:id', authenticate, isAdmin, controller.update);

export default router;

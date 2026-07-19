import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateTeacherAllocation } from '../../controllers/validation.js';
import { getAll, create, remove } from '../../controllers/teacherSubject.controller.js';

const router = express.Router();

/**
 * @swagger
 * /teacher-subjects:
 *   get:
 *     tags: [Teacher Subjects]
 *     summary: Get all teacher-subject-class allocations
 *     operationId: getAllTeacherSubjects
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of teacher allocations
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TeacherSubject'
 *       500:
 *         description: Failed to fetch teacher allocations
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /teacher-subjects:
 *   post:
 *     tags: [Teacher Subjects]
 *     summary: Allocate a teacher to a subject and class
 *     operationId: createTeacherSubject
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [teacher_id, subject_id, class_id, trade_id]
 *             properties:
 *               teacher_id: { type: string, format: uuid }
 *               subject_id: { type: string, format: uuid }
 *               class_id: { type: string, format: uuid }
 *               trade_id: { type: string, format: uuid }
 *     responses:
 *       201:
 *         description: Allocation created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/TeacherSubject'
 *                 message: { type: string, example: Created }
 *       500:
 *         description: Failed to create allocation
 */
router.post('/', authenticate, isAdmin, validateTeacherAllocation, create);

/**
 * @swagger
 * /teacher-subjects/{teacher_id}/{subject_id}/{class_id}:
 *   delete:
 *     tags: [Teacher Subjects]
 *     summary: Remove a teacher-subject-class allocation
 *     operationId: deleteTeacherSubject
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teacher_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: subject_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: class_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Allocation deleted
 *       404:
 *         description: Allocation not found
 *       500:
 *         description: Failed to delete allocation
 */
router.delete('/:teacher_id/:subject_id/:class_id', authenticate, isAdmin, remove);

export default router;

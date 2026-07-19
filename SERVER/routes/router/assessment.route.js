import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateAssessment } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove } from '../../controllers/assessment.controller.js';

const router = express.Router();

/**
 * @swagger
 * /assessments:
 *   get:
 *     tags: [Assessments]
 *     summary: Get all assessments
 *     operationId: getAllAssessments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: subject_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: term_id
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: List of assessments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Assessment'
 *       500:
 *         description: Failed to fetch assessments
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /assessments/{id}:
 *   get:
 *     tags: [Assessments]
 *     summary: Get assessment by ID
 *     operationId: getAssessmentById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Assessment details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Assessment'
 *       404:
 *         description: Assessment not found
 *       500:
 *         description: Failed to fetch assessment
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /assessments:
 *   post:
 *     tags: [Assessments]
 *     summary: Create a new assessment
 *     operationId: createAssessment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [trade_id, teacher_id, subject_id, term_id, title, total_marks]
 *             properties:
 *               trade_id: { type: string, format: uuid }
 *               teacher_id: { type: string, format: uuid }
 *               subject_id: { type: string, format: uuid }
 *               term_id: { type: string, format: uuid }
 *               title: { type: string, example: "Mid-Term Exam" }
 *               total_marks: { type: number, example: 100 }
 *     responses:
 *       201:
 *         description: Assessment created
 *       500:
 *         description: Failed to create assessment
 */
router.post('/', authenticate, isAdmin, validateAssessment, create);

/**
 * @swagger
 * /assessments/{id}:
 *   put:
 *     tags: [Assessments]
 *     summary: Update an assessment
 *     operationId: updateAssessment
 *     security:
 *       - bearerAuth: []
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
 *               trade_id: { type: string, format: uuid }
 *               teacher_id: { type: string, format: uuid }
 *               subject_id: { type: string, format: uuid }
 *               term_id: { type: string, format: uuid }
 *               title: { type: string }
 *               total_marks: { type: number }
 *     responses:
 *       200:
 *         description: Assessment updated
 *       404:
 *         description: Assessment not found
 *       500:
 *         description: Failed to update assessment
 */
router.put('/:id', authenticate, isAdmin, validateAssessment, update);

/**
 * @swagger
 * /assessments/{id}:
 *   delete:
 *     tags: [Assessments]
 *     summary: Delete an assessment
 *     operationId: deleteAssessment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Assessment deleted
 *       404:
 *         description: Assessment not found
 *       500:
 *         description: Failed to delete assessment
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

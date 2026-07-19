import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateGrade } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove } from '../../controllers/gradingSystem.controller.js';

const router = express.Router();

/**
 * @swagger
 * /grading-system:
 *   get:
 *     tags: [Grading System]
 *     summary: Get all grading entries
 *     operationId: getAllGradingSystem
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of grading entries
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GradingSystemEntry'
 *       500:
 *         description: Failed to fetch grading systems
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /grading-system/{id}:
 *   get:
 *     tags: [Grading System]
 *     summary: Get grading entry by ID
 *     operationId: getGradingSystemById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Grading entry details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/GradingSystemEntry'
 *       404:
 *         description: Grading system not found
 *       500:
 *         description: Failed to fetch grading system
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /grading-system:
 *   post:
 *     tags: [Grading System]
 *     summary: Create a grading entry
 *     operationId: createGradingSystem
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [grade, min_mark, max_mark]
 *             properties:
 *               grade: { type: string, example: "A" }
 *               min_mark: { type: number, example: 80 }
 *               max_mark: { type: number, example: 100 }
 *               remarks: { type: string, example: "Excellent" }
 *     responses:
 *       201:
 *         description: Grading entry created
 *       500:
 *         description: Failed to create grading system
 */
router.post('/', authenticate, isAdmin, validateGrade, create);

/**
 * @swagger
 * /grading-system/{id}:
 *   put:
 *     tags: [Grading System]
 *     summary: Update a grading entry
 *     operationId: updateGradingSystem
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
 *               grade: { type: string }
 *               min_mark: { type: number }
 *               max_mark: { type: number }
 *               remarks: { type: string }
 *     responses:
 *       200:
 *         description: Grading entry updated
 *       404:
 *         description: Grading system not found
 *       500:
 *         description: Failed to update grading system
 */
router.put('/:id', authenticate, isAdmin, validateGrade, update);

/**
 * @swagger
 * /grading-system/{id}:
 *   delete:
 *     tags: [Grading System]
 *     summary: Delete a grading entry
 *     operationId: deleteGradingSystem
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Grading entry deleted
 *       500:
 *         description: Failed to delete grading system
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

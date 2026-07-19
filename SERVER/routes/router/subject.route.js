import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateSubject } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove } from '../../controllers/subject.controller.js';

const router = express.Router();

/**
 * @swagger
 * /subjects:
 *   get:
 *     tags: [Subjects]
 *     summary: Get all subjects
 *     operationId: getAllSubjects
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: class_id
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: List of subjects
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Subject'
 *       500:
 *         description: Failed to fetch subjects
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /subjects/{id}:
 *   get:
 *     tags: [Subjects]
 *     summary: Get subject by ID
 *     operationId: getSubjectById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Subject details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Subject'
 *       404:
 *         description: Subject not found
 *       500:
 *         description: Failed to fetch subject
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /subjects:
 *   post:
 *     tags: [Subjects]
 *     summary: Create a new subject
 *     operationId: createSubject
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               trade_id: { type: string, format: uuid, nullable: true }
 *               class_id: { type: string, format: uuid, nullable: true }
 *               code: { type: string, example: "MATH101" }
 *               name: { type: string, example: "Mathematics" }
 *               weight: { type: number, example: 100 }
 *     responses:
 *       201:
 *         description: Subject created
 *       500:
 *         description: Failed to create subject
 */
router.post('/', authenticate, isAdmin, validateSubject, create);

/**
 * @swagger
 * /subjects/{id}:
 *   put:
 *     tags: [Subjects]
 *     summary: Update a subject
 *     operationId: updateSubject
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
 *               trade_id: { type: string, format: uuid, nullable: true }
 *               class_id: { type: string, format: uuid, nullable: true }
 *               code: { type: string }
 *               name: { type: string }
 *               weight: { type: number }
 *     responses:
 *       200:
 *         description: Subject updated
 *       404:
 *         description: Subject not found
 *       500:
 *         description: Failed to update subject
 */
router.put('/:id', authenticate, isAdmin, validateSubject, update);

/**
 * @swagger
 * /subjects/{id}:
 *   delete:
 *     tags: [Subjects]
 *     summary: Delete a subject
 *     operationId: deleteSubject
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Subject deleted
 *       500:
 *         description: Failed to delete subject
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

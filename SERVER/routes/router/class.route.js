import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateClass } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove } from '../../controllers/class.controller.js';

const router = express.Router();

/**
 * @swagger
 * /classes:
 *   get:
 *     tags: [Classes]
 *     summary: Get all classes
 *     operationId: getAllClasses
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *         description: Filter by trade
 *     responses:
 *       200:
 *         description: List of classes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Class'
 *       500:
 *         description: Failed to fetch classes
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /classes/{id}:
 *   get:
 *     tags: [Classes]
 *     summary: Get class by ID
 *     operationId: getClassById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Class details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Class'
 *       404:
 *         description: Class not found
 *       500:
 *         description: Failed to fetch class
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /classes:
 *   post:
 *     tags: [Classes]
 *     summary: Create a new class
 *     operationId: createClass
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [trade_id, name, capacity]
 *             properties:
 *               trade_id: { type: string, format: uuid }
 *               name: { type: string, example: "S1A" }
 *               level: { type: string, example: "S1" }
 *               capacity: { type: integer, example: 40 }
 *     responses:
 *       201:
 *         description: Class created
 *       500:
 *         description: Failed to create class
 */
router.post('/', authenticate, isAdmin, validateClass, create);

/**
 * @swagger
 * /classes/{id}:
 *   put:
 *     tags: [Classes]
 *     summary: Update a class
 *     operationId: updateClass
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
 *             required: [trade_id, name, level, capacity]
 *             properties:
 *               trade_id: { type: string, format: uuid }
 *               name: { type: string }
 *               level: { type: string }
 *               capacity: { type: integer }
 *     responses:
 *       200:
 *         description: Class updated
 *       404:
 *         description: Class not found
 *       500:
 *         description: Failed to update class
 */
router.put('/:id', authenticate, isAdmin, validateClass, update);

/**
 * @swagger
 * /classes/{id}:
 *   delete:
 *     tags: [Classes]
 *     summary: Delete a class
 *     operationId: deleteClass
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Class deleted
 *       500:
 *         description: Failed to delete class
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

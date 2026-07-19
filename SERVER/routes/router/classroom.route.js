import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { getAll, create, update, remove } from '../../controllers/classroom.controller.js';

const router = express.Router();

/**
 * @swagger
 * /classrooms:
 *   get:
 *     tags: [Classrooms]
 *     summary: Get all classrooms
 *     operationId: getAllClassrooms
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of classrooms
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Classroom'
 *       500:
 *         description: Failed to fetch classrooms
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /classrooms:
 *   post:
 *     tags: [Classrooms]
 *     summary: Create a new classroom
 *     operationId: createClassroom
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, code, capacity]
 *             properties:
 *               name: { type: string, example: "Room 101" }
 *               code: { type: string, example: "R101" }
 *               capacity: { type: integer, example: 40 }
 *               building: { type: string, example: "Main Block" }
 *               room_type: { type: string, example: "Lecture Hall" }
 *     responses:
 *       201:
 *         description: Classroom created
 *       500:
 *         description: Failed to create classroom
 */
router.post('/', authenticate, isAdmin, create);

/**
 * @swagger
 * /classrooms/{id}:
 *   put:
 *     tags: [Classrooms]
 *     summary: Update a classroom
 *     operationId: updateClassroom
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
 *               name: { type: string }
 *               code: { type: string }
 *               capacity: { type: integer }
 *               building: { type: string }
 *               room_type: { type: string }
 *     responses:
 *       200:
 *         description: Classroom updated
 *       404:
 *         description: Not found
 *       500:
 *         description: Failed to update classroom
 */
router.put('/:id', authenticate, isAdmin, update);

/**
 * @swagger
 * /classrooms/{id}:
 *   delete:
 *     tags: [Classrooms]
 *     summary: Delete a classroom
 *     operationId: deleteClassroom
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Classroom deleted
 *       404:
 *         description: Not found
 *       500:
 *         description: Failed to delete classroom
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

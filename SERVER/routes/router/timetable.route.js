import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { getAll, create, update, remove } from '../../controllers/timetable.controller.js';

const router = express.Router();

/**
 * @swagger
 * /timetable:
 *   get:
 *     tags: [Timetable]
 *     summary: Get timetable entries
 *     operationId: getAllTimetable
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: class_id
 *         schema: { type: string, format: uuid }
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
 *         description: Timetable entries
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Timetable'
 *       500:
 *         description: Failed to fetch timetable
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /timetable:
 *   post:
 *     tags: [Timetable]
 *     summary: Create a timetable entry
 *     operationId: createTimetableEntry
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [class_id, subject_id, teacher_id, classroom_id, academic_year_id, term_id, day_of_week, start_time, end_time]
 *             properties:
 *               class_id: { type: string, format: uuid }
 *               subject_id: { type: string, format: uuid }
 *               teacher_id: { type: string, format: uuid }
 *               classroom_id: { type: string, format: uuid }
 *               academic_year_id: { type: string, format: uuid }
 *               term_id: { type: string, format: uuid }
 *               day_of_week: { $ref: '#/components/schemas/DayOfWeek' }
 *               start_time: { type: string, example: "08:00" }
 *               end_time: { type: string, example: "09:00" }
 *     responses:
 *       201:
 *         description: Timetable entry created
 *       409:
 *         description: Time slot conflict
 *       500:
 *         description: Failed to create timetable entry
 */
router.post('/', authenticate, create);

/**
 * @swagger
 * /timetable/{id}:
 *   put:
 *     tags: [Timetable]
 *     summary: Update a timetable entry
 *     operationId: updateTimetableEntry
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
 *               class_id: { type: string, format: uuid }
 *               subject_id: { type: string, format: uuid }
 *               teacher_id: { type: string, format: uuid }
 *               classroom_id: { type: string, format: uuid }
 *               academic_year_id: { type: string, format: uuid }
 *               term_id: { type: string, format: uuid }
 *               day_of_week: { $ref: '#/components/schemas/DayOfWeek' }
 *               start_time: { type: string }
 *               end_time: { type: string }
 *     responses:
 *       200:
 *         description: Timetable entry updated
 *       404:
 *         description: Not found
 *       500:
 *         description: Failed to update timetable
 */
router.put('/:id', authenticate, update);

/**
 * @swagger
 * /timetable/{id}:
 *   delete:
 *     tags: [Timetable]
 *     summary: Delete a timetable entry
 *     operationId: deleteTimetableEntry
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Timetable entry deleted
 *       404:
 *         description: Not found
 *       500:
 *         description: Failed to delete timetable
 */
router.delete('/:id', authenticate, remove);

export default router;

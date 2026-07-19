import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateAcademicYear } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove, setCurrent } from '../../controllers/academicYear.controller.js';

const router = express.Router();

/**
 * @swagger
 * /academic-years:
 *   get:
 *     tags: [Academic Years]
 *     summary: Get all academic years
 *     operationId: getAllAcademicYears
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of academic years
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AcademicYear'
 *       500:
 *         description: Failed to fetch academic years
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /academic-years/{id}:
 *   get:
 *     tags: [Academic Years]
 *     summary: Get academic year by ID
 *     operationId: getAcademicYearById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Academic year details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/AcademicYear'
 *       404:
 *         description: Academic year not found
 *       500:
 *         description: Failed to fetch academic year
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /academic-years:
 *   post:
 *     tags: [Academic Years]
 *     summary: Create a new academic year
 *     operationId: createAcademicYear
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, start_date, end_date]
 *             properties:
 *               name: { type: string, example: "2026" }
 *               start_date: { type: string, format: date }
 *               end_date: { type: string, format: date }
 *               is_current: { type: boolean }
 *     responses:
 *       201:
 *         description: Academic year created
 *       500:
 *         description: Failed to create academic year
 */
router.post('/', authenticate, isAdmin, validateAcademicYear, create);

/**
 * @swagger
 * /academic-years/{id}:
 *   put:
 *     tags: [Academic Years]
 *     summary: Update an academic year
 *     operationId: updateAcademicYear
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
 *               start_date: { type: string, format: date }
 *               end_date: { type: string, format: date }
 *               is_current: { type: boolean }
 *     responses:
 *       200:
 *         description: Academic year updated
 *       404:
 *         description: Academic year not found
 *       500:
 *         description: Failed to update academic year
 */
router.put('/:id', authenticate, isAdmin, validateAcademicYear, update);

/**
 * @swagger
 * /academic-years/{id}/set-current:
 *   put:
 *     tags: [Academic Years]
 *     summary: Set an academic year as current
 *     operationId: setAcademicYearCurrent
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Current academic year updated
 *       500:
 *         description: Failed to set current academic year
 */
router.put('/:id/set-current', authenticate, isAdmin, setCurrent);

/**
 * @swagger
 * /academic-years/{id}:
 *   delete:
 *     tags: [Academic Years]
 *     summary: Delete an academic year
 *     operationId: deleteAcademicYear
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Academic year deleted
 *       500:
 *         description: Failed to delete academic year
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

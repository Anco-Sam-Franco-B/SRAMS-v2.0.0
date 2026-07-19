import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateTerm } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove, setCurrent } from '../../controllers/term.controller.js';

const router = express.Router();

/**
 * @swagger
 * /terms:
 *   get:
 *     tags: [Terms]
 *     summary: Get all terms
 *     operationId: getAllTerms
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of terms
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Term'
 *       500:
 *         description: Failed to fetch terms
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /terms/{id}:
 *   get:
 *     tags: [Terms]
 *     summary: Get term by ID
 *     operationId: getTermById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Term details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Term'
 *       404:
 *         description: Term not found
 *       500:
 *         description: Failed to fetch term
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /terms:
 *   post:
 *     tags: [Terms]
 *     summary: Create a new term
 *     operationId: createTerm
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [academic_year_id, name]
 *             properties:
 *               academic_year_id: { type: string, format: uuid }
 *               name: { type: string, example: "Term 1" }
 *               start_date: { type: string, format: date, nullable: true }
 *               end_date: { type: string, format: date, nullable: true }
 *               is_current: { type: boolean }
 *     responses:
 *       201:
 *         description: Term created
 *       500:
 *         description: Failed to create term
 */
router.post('/', authenticate, isAdmin, validateTerm, create);

/**
 * @swagger
 * /terms/{id}:
 *   put:
 *     tags: [Terms]
 *     summary: Update a term
 *     operationId: updateTerm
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
 *               academic_year_id: { type: string, format: uuid }
 *               name: { type: string }
 *               start_date: { type: string, format: date, nullable: true }
 *               end_date: { type: string, format: date, nullable: true }
 *               is_current: { type: boolean }
 *     responses:
 *       200:
 *         description: Term updated
 *       404:
 *         description: Term not found
 *       500:
 *         description: Failed to update term
 */
router.put('/:id', authenticate, isAdmin, validateTerm, update);

/**
 * @swagger
 * /terms/{id}/set-current:
 *   put:
 *     tags: [Terms]
 *     summary: Set a term as current
 *     operationId: setTermCurrent
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Current term updated
 *       500:
 *         description: Failed to set current term
 */
router.put('/:id/set-current', authenticate, isAdmin, setCurrent);

/**
 * @swagger
 * /terms/{id}:
 *   delete:
 *     tags: [Terms]
 *     summary: Delete a term
 *     operationId: deleteTerm
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Term deleted
 *       500:
 *         description: Failed to delete term
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

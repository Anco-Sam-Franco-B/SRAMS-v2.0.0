import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validatePromotion } from '../../controllers/validation.js';
import { getAll, promote } from '../../controllers/promotion.controller.js';

const router = express.Router();

/**
 * @swagger
 * /promotions:
 *   get:
 *     tags: [Promotions]
 *     summary: Get all student promotions
 *     operationId: getAllPromotions
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: academic_year_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of promotions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StudentPromotion'
 *       500:
 *         description: Failed to fetch promotions
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /promotions/promote:
 *   post:
 *     tags: [Promotions]
 *     summary: Promote students to next class
 *     operationId: promoteStudents
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [promotions]
 *             properties:
 *               promotions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [student_id, from_class, to_class, academic_year_id, trade_id, status]
 *                   properties:
 *                     student_id: { type: string, format: uuid }
 *                     from_class: { type: string, format: uuid }
 *                     to_class: { type: string, format: uuid }
 *                     academic_year_id: { type: string, format: uuid }
 *                     trade_id: { type: string, format: uuid }
 *                     status: { type: string, example: Promote }
 *     responses:
 *       201:
 *         description: Students promoted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StudentPromotion'
 *                 message: { type: string }
 *       500:
 *         description: Failed to promote students
 */
router.post('/promote', authenticate, isAdmin, validatePromotion, promote);

export default router;

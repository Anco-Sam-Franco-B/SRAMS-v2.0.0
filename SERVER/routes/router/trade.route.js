import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateTrade } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove } from '../../controllers/trade.controller.js';

const router = express.Router();

/**
 * @swagger
 * /trades:
 *   get:
 *     tags: [Trades]
 *     summary: Get all trades
 *     operationId: getAllTrades
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of trades
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Trade'
 *       500:
 *         description: Failed to fetch trades
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /trades/{id}:
 *   get:
 *     tags: [Trades]
 *     summary: Get trade by ID
 *     operationId: getTradeById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Trade details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Trade'
 *       404:
 *         description: Trade not found
 *       500:
 *         description: Failed to fetch trade
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /trades:
 *   post:
 *     tags: [Trades]
 *     summary: Create a new trade
 *     operationId: createTrade
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, name]
 *             properties:
 *               code: { type: string, example: "CS" }
 *               name: { type: string, example: "Computer Science" }
 *     responses:
 *       201:
 *         description: Trade created
 *       500:
 *         description: Failed to create trade
 */
router.post('/', authenticate, isAdmin, validateTrade, create);

/**
 * @swagger
 * /trades/{id}:
 *   put:
 *     tags: [Trades]
 *     summary: Update a trade
 *     operationId: updateTrade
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
 *               code: { type: string }
 *               name: { type: string }
 *     responses:
 *       200:
 *         description: Trade updated
 *       404:
 *         description: Trade not found
 *       500:
 *         description: Failed to update trade
 */
router.put('/:id', authenticate, isAdmin, validateTrade, update);

/**
 * @swagger
 * /trades/{id}:
 *   delete:
 *     tags: [Trades]
 *     summary: Delete a trade
 *     operationId: deleteTrade
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Trade deleted
 *       500:
 *         description: Failed to delete trade
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

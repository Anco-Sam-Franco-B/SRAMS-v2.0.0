import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateReportCard } from '../../controllers/validation.js';
import {
  getAll, getById, generate, update, remove, publish, getPromotionRecommendation, generatePDF
} from '../../controllers/reportCard.controller.js';

const router = express.Router();

/**
 * @swagger
 * /report-cards:
 *   get:
 *     tags: [Report Cards]
 *     summary: Get all report cards
 *     operationId: getAllReportCards
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: term_id
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: student_id
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: List of report cards
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ReportCard'
 *       500:
 *         description: Failed to fetch report cards
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /report-cards/generate:
 *   post:
 *     tags: [Report Cards]
 *     summary: Generate report cards for a trade and term
 *     operationId: generateReportCards
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [trade_id, term_id]
 *             properties:
 *               trade_id: { type: string, format: uuid }
 *               term_id: { type: string, format: uuid }
 *     responses:
 *       201:
 *         description: Report cards generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     count: { type: integer }
 *                     classAvgGPA: { type: number, nullable: true }
 *                     topStudent: { type: object, nullable: true }
 *                     divisionBreakdown: { type: object }
 *                 message: { type: string }
 *       500:
 *         description: Failed to generate report cards
 */
router.post('/generate', authenticate, isAdmin, generate);

/**
 * @swagger
 * /report-cards/publish:
 *   post:
 *     tags: [Report Cards]
 *     summary: Publish report cards for a trade and term
 *     operationId: publishReportCards
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [term_id, trade_id]
 *             properties:
 *               term_id: { type: string, format: uuid }
 *               trade_id: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Report cards published
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 count: { type: integer }
 *       500:
 *         description: Failed to publish report cards
 */
router.post('/publish', authenticate, isAdmin, publish);

/**
 * @swagger
 * /report-cards/promotion-recommendation:
 *   get:
 *     tags: [Report Cards]
 *     summary: Get promotion recommendations based on report cards
 *     operationId: getPromotionRecommendation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: trade_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: term_id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Promotion recommendations
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       student_id: { type: string, format: uuid }
 *                       first_name: { type: string }
 *                       last_name: { type: string }
 *                       admission_no: { type: string }
 *                       class_name: { type: string }
 *                       average: { type: number }
 *                       grade: { type: string }
 *                       division: { type: string }
 *                       recommendation: { type: string, enum: [Promote, Repeat, Refer] }
 *       500:
 *         description: Failed to get recommendations
 */
router.get('/promotion-recommendation', authenticate, getPromotionRecommendation);

/**
 * @swagger
 * /report-cards/{id}:
 *   get:
 *     tags: [Report Cards]
 *     summary: Get full report card by ID
 *     operationId: getReportCardById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Full report card data including marks, attendance, grading
 *       404:
 *         description: Report card not found
 *       500:
 *         description: Failed to fetch report card
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /report-cards/{id}:
 *   put:
 *     tags: [Report Cards]
 *     summary: Update report card comments
 *     operationId: updateReportCard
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
 *               teacher_comment: { type: string }
 *               head_teacher_comment: { type: string }
 *     responses:
 *       200:
 *         description: Report card updated
 *       404:
 *         description: Report card not found
 *       500:
 *         description: Failed to update report card
 */
router.put('/:id', authenticate, isAdmin, validateReportCard, update);

router.get('/:id/generate-pdf', authenticate, generatePDF);

/**
 * @swagger
 * /report-cards/{id}:
 *   delete:
 *     tags: [Report Cards]
 *     summary: Delete a report card
 *     operationId: deleteReportCard
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Report card deleted
 *       404:
 *         description: Report card not found
 *       500:
 *         description: Failed to delete report card
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

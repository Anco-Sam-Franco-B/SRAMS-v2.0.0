import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { uploadAny, handleMulterError } from '../../middleware/upload.js';
import { uploadLimiter } from '../../middleware/rateLimiter.js';
import * as controller from '../../controllers/fileUpload.controller.js';

const router = express.Router();

/**
 * @swagger
 * /upload/{entityType}/{entityId}:
 *   post:
 *     tags: [File Upload]
 *     summary: Upload a file for an entity
 *     operationId: uploadFile
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: entityType
 *         required: true
 *         schema: { type: string }
 *         description: Entity type (e.g., student, teacher, assessment)
 *       - in: path
 *         name: entityId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: "Allowed: images (JPEG, PNG, GIF, WebP) up to 5MB; documents (PDF, DOC, DOCX, XLS, XLSX, CSV) up to 10MB"
 *     responses:
 *       201:
 *         description: File uploaded
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/FileUpload'
 *       400:
 *         description: No file provided or file type not allowed
 *       401:
 *         description: Not authenticated
 *       429:
 *         description: Too many file uploads
 *       500:
 *         description: Failed to upload file
 */
router.post('/:entityType/:entityId', authenticate, uploadLimiter, uploadAny.single('file'), handleMulterError, controller.upload);

/**
 * @swagger
 * /upload/{entityType}/{entityId}:
 *   get:
 *     tags: [File Upload]
 *     summary: Get files for an entity
 *     operationId: getEntityFiles
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: entityType
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: entityId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: List of files
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/FileUpload'
 *       500:
 *         description: Failed to fetch files
 */
router.get('/:entityType/:entityId', authenticate, controller.getFiles);

/**
 * @swagger
 * /upload/{id}:
 *   delete:
 *     tags: [File Upload]
 *     summary: Delete a file
 *     operationId: deleteFile
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: File deleted
 *       404:
 *         description: File not found
 *       500:
 *         description: Failed to delete file
 */
router.delete('/:id', authenticate, controller.deleteFile);

export default router;

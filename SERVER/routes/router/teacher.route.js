import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { getAll, getById, create, update, remove, getAssignedClasses } from '../../controllers/teacher.controller.js';

const router = express.Router();

/**
 * @swagger
 * /teachers/profile:
 *   get:
 *     tags: [Teachers]
 *     summary: Get current teacher's own profile
 *     operationId: getTeacherProfile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Teacher profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Teacher'
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Teacher not found
 */
router.get('/profile', authenticate, async (req, res) => {
    try {
        const pool = (await import('../../config/db.js')).default;
        const { rows } = await pool.query(
            `SELECT t.*, tr.name as trade_name, u.first_name, u.last_name, u.email, u.is_active
             FROM teachers t
             LEFT JOIN trade tr ON t.trade_id = tr.id
             LEFT JOIN users u ON t.user_id = u.id
             WHERE t.user_id = $1`,
            [req.user.id]
        );
        if (rows.length === 0) return res.status(404).json({ error: 'Teacher not found' });
        res.json({ data: rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

/**
 * @swagger
 * /teachers:
 *   get:
 *     tags: [Teachers]
 *     summary: Get all teachers
 *     operationId: getAllTeachers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of teachers
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Teacher'
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Failed to fetch teachers
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /teachers/{id}/assignments:
 *   get:
 *     tags: [Teachers]
 *     summary: Get teacher's assigned classes and subjects
 *     operationId: getTeacherAssignments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Assigned classes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TeacherSubject'
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Failed to fetch assigned classes
 */
router.get('/:id/assignments', authenticate, getAssignedClasses);

/**
 * @swagger
 * /teachers/{id}:
 *   get:
 *     tags: [Teachers]
 *     summary: Get teacher by ID
 *     operationId: getTeacherById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Teacher details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Teacher'
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Teacher not found
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /teachers:
 *   post:
 *     tags: [Teachers]
 *     summary: Create a new teacher
 *     operationId: createTeacher
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [trade_id, user_id]
 *             properties:
 *               trade_id: { type: string, format: uuid }
 *               user_id: { type: string, format: uuid }
 *     responses:
 *       201:
 *         description: Teacher created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data: { $ref: '#/components/schemas/Teacher' }
 *                 message: { type: string, example: Created }
 *       400:
 *         description: trade_id and user_id are required
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Failed to create teacher
 */
router.post('/', authenticate, isAdmin, create);

/**
 * @swagger
 * /teachers/{id}:
 *   put:
 *     tags: [Teachers]
 *     summary: Update teacher details
 *     operationId: updateTeacher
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
 *             required: [trade_id]
 *             properties:
 *               trade_id: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Teacher updated
 *       400:
 *         description: trade_id is required
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Teacher not found
 *       500:
 *         description: Failed to update teacher
 */
router.put('/:id', authenticate, isAdmin, update);

/**
 * @swagger
 * /teachers/{id}:
 *   delete:
 *     tags: [Teachers]
 *     summary: Delete a teacher
 *     operationId: deleteTeacher
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Teacher deleted
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Teacher not found
 *       500:
 *         description: Failed to delete teacher
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

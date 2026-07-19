import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateStudent } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove, changePin, loginWithPin, getStudentDashboard } from '../../controllers/student.controller.js';

const router = express.Router();

/**
 * @swagger
 * /students/login-pin:
 *   post:
 *     tags: [Students]
 *     summary: Student login with admission number and PIN
 *     operationId: loginWithPin
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [admission_no, pin]
 *             properties:
 *               admission_no:
 *                 type: string
 *                 example: "ADM-2026-0001"
 *               pin:
 *                 type: string
 *                 example: "1234"
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     role:
 *                       type: string
 *                       example: Student
 *                     studentId:
 *                       type: string
 *                       format: uuid
 *                     first_name:
 *                       type: string
 *                     last_name:
 *                       type: string
 *       401:
 *         description: Invalid PIN or admission number
 *       423:
 *         description: Account locked
 *       500:
 *         description: Failed to login
 */
router.post('/login-pin', loginWithPin);

/**
 * @swagger
 * /students/dashboard:
 *   get:
 *     tags: [Students]
 *     summary: Get student dashboard stats
 *     operationId: getStudentDashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 student:
 *                   $ref: '#/components/schemas/Student'
 *                 stats:
 *                   type: object
 *                   properties:
 *                     average: { type: number }
 *                     attendance_pct: { type: number }
 *                     position: { type: integer, nullable: true }
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Student not found
 */
router.get('/dashboard', authenticate, getStudentDashboard);

/**
 * @swagger
 * /students:
 *   get:
 *     tags: [Students]
 *     summary: Get all students
 *     operationId: getAllStudents
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: trade_id
 *         schema: { type: string, format: uuid }
 *         description: Filter by trade
 *       - in: query
 *         name: class_id
 *         schema: { type: string, format: uuid }
 *         description: Filter by class
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search by name or admission number
 *     responses:
 *       200:
 *         description: List of students
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Student'
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Failed to fetch students
 */
router.get('/', authenticate, getAll);

/**
 * @swagger
 * /students/{id}:
 *   get:
 *     tags: [Students]
 *     summary: Get student by ID
 *     operationId: getStudentById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Student details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Student'
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Student not found
 *       500:
 *         description: Failed to fetch student
 */
router.get('/:id', authenticate, getById);

/**
 * @swagger
 * /students:
 *   post:
 *     tags: [Students]
 *     summary: Create a new student
 *     operationId: createStudent
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [first_name, last_name]
 *             properties:
 *               trade_id: { type: string, format: uuid, nullable: true }
 *               class_id: { type: string, format: uuid, nullable: true }
 *               first_name: { type: string, example: Jean }
 *               last_name: { type: string, example: Baptiste }
 *               email: { type: string, format: email, nullable: true }
 *               gender: { type: string, example: Male }
 *               nationality: { type: string, example: Rwandan }
 *               phone: { type: string, example: "+250788000000" }
 *               date_of_birth: { type: string, format: date, nullable: true }
 *     responses:
 *       201:
 *         description: Student created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Student'
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Failed to create student
 */
router.post('/', authenticate, isAdmin, validateStudent, create);

/**
 * @swagger
 * /students/{id}:
 *   put:
 *     tags: [Students]
 *     summary: Update student details
 *     operationId: updateStudent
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
 *             required: [first_name, last_name]
 *             properties:
 *               first_name: { type: string }
 *               last_name: { type: string }
 *               email: { type: string, format: email, nullable: true }
 *               gender: { type: string }
 *               nationality: { type: string }
 *               phone: { type: string }
 *               date_of_birth: { type: string, format: date, nullable: true }
 *               trade_id: { type: string, format: uuid, nullable: true }
 *               class_id: { type: string, format: uuid, nullable: true }
 *     responses:
 *       200:
 *         description: Student updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Student'
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Student not found
 *       500:
 *         description: Failed to update student
 */
router.put('/:id', authenticate, isAdmin, validateStudent, update);

/**
 * @swagger
 * /students/{id}:
 *   delete:
 *     tags: [Students]
 *     summary: Delete a student
 *     operationId: deleteStudent
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Student deleted
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Student not found
 *       500:
 *         description: Failed to delete student
 */
router.delete('/:id', authenticate, isAdmin, remove);

/**
 * @swagger
 * /students/{id}/pin:
 *   put:
 *     tags: [Students]
 *     summary: Change student PIN
 *     operationId: changeStudentPin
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
 *             required: [current_pin, new_pin]
 *             properties:
 *               current_pin: { type: string, example: "1234" }
 *               new_pin: { type: string, example: "5678" }
 *     responses:
 *       200:
 *         description: PIN changed successfully
 *       400:
 *         description: Current PIN is incorrect
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Student not found
 *       500:
 *         description: Failed to change PIN
 */
router.put('/:id/pin', authenticate, changePin);

export default router;

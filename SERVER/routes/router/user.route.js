import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { isAdmin } from '../../middleware/authorization.js';
import { validateRegister, validateRoleChange } from '../../controllers/validation.js';
import { getAll, getById, create, update, remove, changeRole, toggleActive, getProfile, updateProfile, getRoles } from '../../controllers/user.controller.js';

const router = express.Router();

router.get('/roles', authenticate, isAdmin, getRoles);

/**
 * @swagger
 * /users/profile:
 *   get:
 *     tags: [Users]
 *     summary: Get own profile
 *     operationId: getMyProfile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: User not found
 */
router.get('/profile', authenticate, getProfile);

/**
 * @swagger
 * /users/profile:
 *   put:
 *     tags: [Users]
 *     summary: Update own profile
 *     operationId: updateMyProfile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [first_name, last_name, email]
 *             properties:
 *               first_name: { type: string }
 *               last_name: { type: string }
 *               email: { type: string, format: email }
 *     responses:
 *       200:
 *         description: Profile updated
 *       400:
 *         description: first_name, last_name, and email are required
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Failed to update profile
 */
router.put('/profile', authenticate, updateProfile);

/**
 * @swagger
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: Get all users
 *     operationId: getAllUsers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *       500:
 *         description: Failed to fetch users
 */
router.get('/', authenticate, isAdmin, getAll);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get user by ID
 *     operationId: getUserById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: User details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to fetch user
 */
router.get('/:id', authenticate, isAdmin, getById);

/**
 * @swagger
 * /users:
 *   post:
 *     tags: [Users]
 *     summary: Create a new user
 *     operationId: createUser
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role_id, first_name, last_name, email, password]
 *             properties:
 *               role_id: { type: string, format: uuid }
 *               first_name: { type: string }
 *               last_name: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string, format: password }
 *     responses:
 *       201:
 *         description: User created
 *       400:
 *         description: Required fields missing
 *       500:
 *         description: Failed to create user
 */
router.post('/', authenticate, isAdmin, validateRegister, create);

/**
 * @swagger
 * /users/{id}/role:
 *   put:
 *     tags: [Users]
 *     summary: Change user role
 *     operationId: changeUserRole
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
 *             required: [role_id]
 *             properties:
 *               role_id: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Role updated
 *       400:
 *         description: role_id is required
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to change user role
 */
router.put('/:id/role', authenticate, isAdmin, validateRoleChange, changeRole);

/**
 * @swagger
 * /users/{id}/toggle-active:
 *   put:
 *     tags: [Users]
 *     summary: Toggle user active/inactive status
 *     operationId: toggleUserActive
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Status toggled
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     id: { type: string, format: uuid }
 *                     is_active: { type: boolean }
 *                 message: { type: string }
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to toggle user status
 */
router.put('/:id/toggle-active', authenticate, isAdmin, toggleActive);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Delete a user
 *     operationId: deleteUser
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: User deleted
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to delete user
 */
router.delete('/:id', authenticate, isAdmin, remove);

export default router;

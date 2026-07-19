import express from 'express'
import {
  createAccount, getCurrentUser, login, logout, refreshToken,
  forgotPassword, resetPassword, verifyEmail, resendVerification,
  changePassword, enable2FA, confirm2FA, disable2FA, verify2FA,
  sendOtp, verifyOtp
} from '../../controllers/auth.controller.js'
import { authenticate } from '../../middleware/auth.middleware.js'

const authRouter = express.Router()

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new account
 *     operationId: register
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fname, lname, email, password]
 *             properties:
 *               fname:
 *                 type: string
 *                 example: John
 *               lname:
 *                 type: string
 *                 example: Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: SecurePass123!
 *     responses:
 *       201:
 *         description: Account created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Account created successfully
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Missing fields or weak password
 *       409:
 *         description: Email already exists
 *       500:
 *         description: Internal server error
 */
authRouter.post('/register', createAccount)

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email and password
 *     operationId: login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               rememberMe:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         description: Missing credentials
 *       401:
 *         description: Invalid credentials
 *       423:
 *         description: Account locked
 *       500:
 *         description: Internal server error
 */
authRouter.post('/login', login)

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 *     operationId: refreshToken
 *     responses:
 *       200:
 *         description: Tokens refreshed
 *       401:
 *         description: No refresh token or invalid session
 *       500:
 *         description: Token refresh failed
 */
authRouter.post('/refresh', refreshToken)

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout and invalidate session
 *     operationId: logout
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
authRouter.post('/logout', logout)

/**
 * @swagger
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current authenticated user
 *     operationId: getCurrentUser
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user info
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserMeResponse'
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: User not found
 */
authRouter.get('/me', authenticate, getCurrentUser)

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request password reset link
 *     operationId: forgotPassword
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Reset link sent (if email exists)
 *       400:
 *         description: Email required
 *       500:
 *         description: Internal server error
 */
authRouter.post('/forgot-password', forgotPassword)

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password with token
 *     operationId: resetPassword
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password]
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password reset successful
 *       400:
 *         description: Invalid/expired token or weak password
 *       500:
 *         description: Internal server error
 */
authRouter.post('/reset-password', resetPassword)

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     tags: [Auth]
 *     summary: Change password (authenticated)
 *     operationId: changePassword
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *               newPassword:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Incorrect current password or weak new password
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Internal server error
 */
authRouter.post('/change-password', authenticate, changePassword)

/**
 * @swagger
 * /auth/verify-email/{token}:
 *   get:
 *     tags: [Auth]
 *     summary: Verify email address
 *     operationId: verifyEmail
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Email verification token
 *     responses:
 *       200:
 *         description: Email verified successfully
 *       400:
 *         description: Invalid verification token
 *       500:
 *         description: Internal server error
 */
authRouter.get('/verify-email/:token', verifyEmail)

/**
 * @swagger
 * /auth/resend-verification:
 *   post:
 *     tags: [Auth]
 *     summary: Resend email verification link
 *     operationId: resendVerification
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Verification link sent (if email exists)
 *       400:
 *         description: Email already verified
 *       500:
 *         description: Internal server error
 */
authRouter.post('/resend-verification', resendVerification)

/**
 * @swagger
 * /auth/2fa/enable:
 *   post:
 *     tags: [Auth]
 *     summary: Initiate two-factor authentication setup
 *     operationId: enable2FA
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 2FA setup initiated
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Internal server error
 */
authRouter.post('/2fa/enable', authenticate, enable2FA)

/**
 * @swagger
 * /auth/2fa/confirm:
 *   post:
 *     tags: [Auth]
 *     summary: Confirm 2FA setup with OTP
 *     operationId: confirm2FA
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: 2FA enabled
 *       400:
 *         description: Invalid OTP
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Internal server error
 */
authRouter.post('/2fa/confirm', authenticate, confirm2FA)

/**
 * @swagger
 * /auth/2fa/disable:
 *   post:
 *     tags: [Auth]
 *     summary: Disable two-factor authentication
 *     operationId: disable2FA
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 2FA disabled
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Internal server error
 */
authRouter.post('/2fa/disable', authenticate, disable2FA)

/**
 * @swagger
 * /auth/2fa/verify:
 *   post:
 *     tags: [Auth]
 *     summary: Verify 2FA code during login
 *     operationId: verify2FA
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [tempToken, code]
 *             properties:
 *               tempToken:
 *                 type: string
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid code or token
 *       401:
 *         description: Expired temp token
 *       500:
 *         description: Internal server error
 */
authRouter.post('/2fa/verify', verify2FA)

/**
 * @swagger
 * /auth/otp/send:
 *   post:
 *     tags: [Auth]
 *     summary: Send OTP to authenticated user's email
 *     operationId: sendOtp
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [login, reset, verify]
 *                 default: login
 *     responses:
 *       200:
 *         description: OTP sent to email
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Internal server error
 */
authRouter.post('/otp/send', authenticate, sendOtp)

/**
 * @swagger
 * /auth/otp/verify:
 *   post:
 *     tags: [Auth]
 *     summary: Verify OTP code
 *     operationId: verifyOtp
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code:
 *                 type: string
 *                 example: "123456"
 *               type:
 *                 type: string
 *                 enum: [login, reset, verify]
 *                 default: login
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid or expired OTP
 *       401:
 *         description: Not authenticated
 *       500:
 *         description: Internal server error
 */
authRouter.post('/otp/verify', authenticate, verifyOtp)

export default authRouter

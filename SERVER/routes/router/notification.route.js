import express from 'express';
import { authenticate } from '../../middleware/auth.middleware.js';
import { getNotifications, markAsRead, markAllAsRead, getUnreadCount } from '../../controllers/notification.controller.js';

const router = express.Router();

router.get('/', authenticate, getNotifications);
router.get('/unread-count', authenticate, getUnreadCount);
router.put('/:id/read', authenticate, markAsRead);
router.put('/read-all', authenticate, markAllAsRead);

export default router;
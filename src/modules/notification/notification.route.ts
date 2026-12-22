import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { NotificationController } from './notification.controller';

const router = express.Router();

router.get('/my', requireAuth, NotificationController.getMyNotifications);
router.patch('/read-all', requireAuth, NotificationController.markAllAsRead);
router.patch('/:id/read', requireAuth, NotificationController.markAsRead);
router.get('/', requireAuth, requireRole('ADMIN'), NotificationController.getAllNotifications);
router.post('/', requireAuth, requireRole('ADMIN'), NotificationController.createNotification);

export const NotificationRoutes = router;

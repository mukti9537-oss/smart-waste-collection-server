import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { UserController } from './user.controller';

const router = express.Router();

router.get('/me', requireAuth, UserController.getMe);
router.post('/sync', requireAuth, UserController.syncUser);
router.patch('/me', requireAuth, UserController.updateMyProfile);

router.get('/', requireAuth, requireRole('ADMIN'), UserController.getAllUsers);
router.get('/:id', requireAuth, requireRole('ADMIN'), UserController.getSingleUser);
router.patch('/:id/role', requireAuth, requireRole('ADMIN'), UserController.updateUserRole);
router.patch('/:id/status', requireAuth, requireRole('ADMIN'), UserController.updateUserStatus);

export const UserRoutes = router;

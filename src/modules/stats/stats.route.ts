import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { StatsController } from './stats.controller';

const router = express.Router();

router.get('/admin', requireAuth, requireRole('ADMIN'), StatsController.getAdminStats);

export const StatsRoutes = router;
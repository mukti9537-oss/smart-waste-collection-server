import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { RecyclingController } from './recycling.controller';

const router = express.Router();

router.get(
  '/summary/stats',
  requireAuth,
  requireRole('ADMIN'),
  RecyclingController.getSummary,
);
router.get(
  '/request/:requestId',
  requireAuth,
  requireRole('ADMIN', 'OPERATOR'),
  RecyclingController.getByRequestId,
);
router.get('/', requireAuth, requireRole('ADMIN', 'OPERATOR'), RecyclingController.getAllRecords);
router.post('/', requireAuth, requireRole('ADMIN', 'OPERATOR'), RecyclingController.createRecord);
router.get('/:id', requireAuth, requireRole('ADMIN', 'OPERATOR'), RecyclingController.getSingleRecord);
router.patch('/:id', requireAuth, requireRole('ADMIN', 'OPERATOR'), RecyclingController.updateRecord);

export const RecyclingRoutes = router;

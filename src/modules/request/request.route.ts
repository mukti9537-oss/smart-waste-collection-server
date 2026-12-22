import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { RequestController } from './request.controller';

const router = express.Router();

router.post('/', requireAuth, requireRole('CUSTOMER'), RequestController.createRequest);
router.get('/my', requireAuth, requireRole('CUSTOMER'), RequestController.getMyRequests);
router.get(
  '/assigned',
  requireAuth,
  requireRole('OPERATOR', 'ADMIN'),
  RequestController.getAssignedRequests,
);
router.get('/', requireAuth, requireRole('ADMIN', 'OPERATOR'), RequestController.getAllRequests);
router.get('/:id', requireAuth, RequestController.getSingleRequest);
router.patch('/:id/assign', requireAuth, requireRole('ADMIN'), RequestController.assignRequest);
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('ADMIN', 'OPERATOR'),
  RequestController.updateRequestStatus,
);
router.patch('/:id/cancel', requireAuth, requireRole('CUSTOMER'), RequestController.cancelMyRequest);

export const RequestRoutes = router;

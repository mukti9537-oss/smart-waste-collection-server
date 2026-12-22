import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { AreaController } from './area.controller';

const router = express.Router();

router.get('/', AreaController.getAllAreas);
router.get('/:id', AreaController.getSingleArea);
router.post('/', requireAuth, requireRole('ADMIN'), AreaController.createArea);
router.patch('/:id', requireAuth, requireRole('ADMIN'), AreaController.updateArea);
router.delete('/:id', requireAuth, requireRole('ADMIN'), AreaController.deleteArea);

export const AreaRoutes = router;

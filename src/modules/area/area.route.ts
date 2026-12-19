import { AreaController } from './area.controller';
import express from 'express';

const router = express.Router();

router.get('/', AreaController.getAllAreas);
router.post('/', AreaController.createArea);

export const AreaRoutes = router;
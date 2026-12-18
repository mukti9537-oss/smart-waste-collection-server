import { AreaController } from './area.controller';
import express from 'express';

const router = express.Router();

router.get('/', AreaController.getAllAreas);

export const AreaRoutes = router;
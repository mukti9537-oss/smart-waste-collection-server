
import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { CategoryController } from './category.controller';

const router = express.Router();

router.get('/', CategoryController.getAllCategories);
router.get('/active', CategoryController.getActiveCategories);
router.get('/:id', CategoryController.getSingleCategory);
router.post('/', requireAuth, requireRole('ADMIN'), CategoryController.createCategory);
router.patch('/:id', requireAuth, requireRole('ADMIN'), CategoryController.updateCategory);
router.delete('/:id', requireAuth, requireRole('ADMIN'), CategoryController.deleteCategory);

export const CategoryRoutes = router;
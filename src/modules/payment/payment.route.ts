import express from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { PaymentController } from './payment.controller';

const router = express.Router();

router.post('/', requireAuth, requireRole('CUSTOMER'), PaymentController.createPayment);
router.post('/create-session/:requestId', requireAuth, requireRole('CUSTOMER'), PaymentController.createPaymentSession);
router.get('/verify/:sessionId', requireAuth, requireRole('CUSTOMER'), PaymentController.verifyPayment);
router.get('/my', requireAuth, requireRole('CUSTOMER'), PaymentController.getMyPayments);
router.get('/', requireAuth, requireRole('ADMIN'), PaymentController.getAllPayments);
router.get('/:id', requireAuth, PaymentController.getSinglePayment);
router.patch('/:id/status', requireAuth, requireRole('ADMIN'), PaymentController.updatePaymentStatus);

export const PaymentRoutes = router;
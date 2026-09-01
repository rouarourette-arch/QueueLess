import express from 'express';
import {
  createPayment,
  getMyPayments,
  getPaymentById,
  updatePaymentStatus,
  getPayments
} from '../controllers/paymentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createPayment);
router.get('/my', authMiddleware, getMyPayments);
router.get('/', authMiddleware, authorizeRoles('ADMIN'), getPayments);
router.get('/:id', authMiddleware, getPaymentById);
router.put('/:id/status', authMiddleware, authorizeRoles('ADMIN'), updatePaymentStatus);

export default router;

import express from 'express';
import {
  addReview,
  getServiceReviews,
  getMyReviews,
  updateReview,
  deleteReview
} from '../controllers/reviewController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/service/:serviceId', getServiceReviews);
router.get('/my', authMiddleware, getMyReviews);
router.post('/', authMiddleware, addReview);
router.put('/:id', authMiddleware, updateReview);
router.delete('/:id', authMiddleware, deleteReview);

export default router;
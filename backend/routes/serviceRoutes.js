import express from 'express';
import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService
} from '../controllers/serviceController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getServices);
router.get('/:id', getServiceById);

router.post('/', authMiddleware, authorizeRoles('ADMIN'), createService);
router.put('/:id', authMiddleware, authorizeRoles('ADMIN'), updateService);
router.delete('/:id', authMiddleware, authorizeRoles('ADMIN'), deleteService);

export default router;
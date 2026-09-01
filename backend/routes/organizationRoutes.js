import express from 'express';
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization
} from '../controllers/organizationController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getOrganizations);
router.get('/:id', getOrganizationById);

router.post('/', authMiddleware, authorizeRoles('ADMIN'), createOrganization);
router.put('/:id', authMiddleware, authorizeRoles('ADMIN'), updateOrganization);
router.delete('/:id', authMiddleware, authorizeRoles('ADMIN'), deleteOrganization);

export default router;
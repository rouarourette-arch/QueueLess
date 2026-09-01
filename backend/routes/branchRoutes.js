import express from 'express';
import {
  createBranch,
  getBranches,
  getBranchById,
  updateBranch,
  deleteBranch,
  assignStaffToBranch
} from '../controllers/branchController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getBranches);
router.get('/:id', getBranchById);

router.post('/', authMiddleware, authorizeRoles('ADMIN'), createBranch);
router.put('/:id', authMiddleware, authorizeRoles('ADMIN'), updateBranch);
router.delete('/:id', authMiddleware, authorizeRoles('ADMIN'), deleteBranch);
router.post('/assign-staff', authMiddleware, authorizeRoles('ADMIN'), assignStaffToBranch);

export default router;
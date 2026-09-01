import express from 'express';
import {
  createQueue,
  getQueues,
  getQueueById,
  updateQueue,
  deleteQueue,
  callNextTicket
} from '../controllers/queueController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, getQueues);
router.get('/:id', authMiddleware, getQueueById);

router.post('/', authMiddleware, authorizeRoles('ADMIN', 'STAFF'), createQueue);
router.post('/:id/call-next', authMiddleware, authorizeRoles('ADMIN', 'STAFF'), callNextTicket);
router.put('/:id', authMiddleware, authorizeRoles('ADMIN', 'STAFF'), updateQueue);
router.delete('/:id', authMiddleware, authorizeRoles('ADMIN', 'STAFF'), deleteQueue);

export default router;

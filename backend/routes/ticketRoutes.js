import express from 'express';
import {
  createTicket,
  getTickets,
  getTicketById,
  getMyTickets,
  getQueueTickets,
  callTicket,
  startService,
  completeTicket,
  skipTicket,
  cancelTicket,
  noShowTicket
} from '../controllers/ticketController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createTicket);
router.get('/', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), getTickets);
router.get('/my', authMiddleware, getMyTickets);
router.get('/queue/:queueId', authMiddleware, getQueueTickets);
router.get('/:id', authMiddleware, getTicketById);

// Staff Workflow Operations
router.post('/:id/call', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), callTicket);
router.post('/:id/start', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), startService);
router.post('/:id/complete', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), completeTicket);
router.post('/:id/skip', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), skipTicket);
router.post('/:id/cancel', authMiddleware, cancelTicket);
router.post('/:id/no-show', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), noShowTicket);

export default router;

import express from 'express';
import {
  createAppointment,
  getMyAppointments,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment
} from '../controllers/appointmentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', authMiddleware, createAppointment);
router.get('/my', authMiddleware, getMyAppointments);
router.get('/', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), getAppointments);
router.get('/:id', authMiddleware, getAppointmentById);
router.put('/:id/status', authMiddleware, authorizeRoles('STAFF', 'ADMIN'), updateAppointmentStatus);
router.delete('/:id', authMiddleware, cancelAppointment);

export default router;

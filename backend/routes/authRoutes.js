import express from 'express';
import { body } from 'express-validator';
import { register, login, getProfile, logout, getAllUsers, updateUser, deleteUser } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  login
);

router.get('/profile', authMiddleware, getProfile);
router.post('/logout', logout);
router.get('/users', authMiddleware, authorizeRoles('ADMIN'), getAllUsers);
router.put('/users/:id', authMiddleware, authorizeRoles('ADMIN'), updateUser);
router.delete('/users/:id', authMiddleware, authorizeRoles('ADMIN'), deleteUser);

export default router;

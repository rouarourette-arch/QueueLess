import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { sequelize } from './models/index.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import organizationRoutes from './routes/organizationRoutes.js';
import branchRoutes from './routes/branchRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// ================================
// Middleware
// ================================

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ================================
// Health Check
// ================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'QueueLess API is running',
  });
});

// ================================
// API Routes
// ================================

// Authentication
app.use('/api/auth', authRoutes);

// Keep this for compatibility with the current frontend
app.use('/api/users', authRoutes);

// Organizations
app.use('/api/organizations', organizationRoutes);

// Branches
app.use('/api/branches', branchRoutes);

// Services
app.use('/api/services', serviceRoutes);

// Queues
app.use('/api/queues', queueRoutes);

// Tickets
app.use('/api/tickets', ticketRoutes);

// Appointments
app.use('/api/appointments', appointmentRoutes);

// Payments
app.use('/api/payments', paymentRoutes);

// Notifications
app.use('/api/notifications', notificationRoutes);

// Reviews
app.use('/api/reviews', reviewRoutes);

// ================================
// Global Error Handler
// ================================

app.use(errorMiddleware);

// ================================
// Database + Server
// ================================

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    await sequelize.sync();

    console.log('Database synchronized successfully.');

    app.listen(PORT, () => {
      console.log(
        `Server running in ${
          process.env.NODE_ENV || 'development'
        } mode on port ${PORT}`
      );
      console.log(`API: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'),
    defaultValue: 'PENDING',
    allowNull: false
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  ticketId: {
    type: DataTypes.UUID,
    allowNull: true
  },
  appointmentId: {
    type: DataTypes.UUID,
    allowNull: true
  }
}, {
  timestamps: true
});

export default Payment;
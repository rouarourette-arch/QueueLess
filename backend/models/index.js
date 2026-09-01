import sequelize from '../config/database.js';
import User from './User.js';
import Organization from './Organization.js';
import Branch from './Branch.js';
import Service from './Service.js';
import Queue from './Queue.js';
import Ticket from './Ticket.js';
import Appointment from './Appointment.js';
import Notification from './Notification.js';
import Payment from './Payment.js';
import Review from './Review.js';

// Organization Relationships
Organization.hasMany(Branch, { foreignKey: 'organizationId', onDelete: 'CASCADE' });
Branch.belongsTo(Organization, { foreignKey: 'organizationId' });

Organization.hasMany(Service, { foreignKey: 'organizationId', onDelete: 'CASCADE' });
Service.belongsTo(Organization, { foreignKey: 'organizationId' });

// Branch Relationships
Branch.hasMany(User, { foreignKey: 'branchId', onDelete: 'SET NULL' });
User.belongsTo(Branch, { foreignKey: 'branchId' });

Branch.hasMany(Queue, { foreignKey: 'branchId', onDelete: 'CASCADE' });
Queue.belongsTo(Branch, { foreignKey: 'branchId' });

// Queue Relationships
Queue.hasMany(Ticket, { foreignKey: 'queueId', onDelete: 'CASCADE' });
Ticket.belongsTo(Queue, { foreignKey: 'queueId' });

// User Relationships
User.hasMany(Ticket, { foreignKey: 'userId', onDelete: 'CASCADE' });
Ticket.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Appointment, { foreignKey: 'userId', onDelete: 'CASCADE' });
Appointment.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Payment, { foreignKey: 'userId', onDelete: 'CASCADE' });
Payment.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Review, { foreignKey: 'userId', onDelete: 'CASCADE' });
Review.belongsTo(User, { foreignKey: 'userId' });

// Service Relationships
Service.hasMany(Ticket, { foreignKey: 'serviceId', onDelete: 'CASCADE' });
Ticket.belongsTo(Service, { foreignKey: 'serviceId' });

Service.hasMany(Appointment, { foreignKey: 'serviceId', onDelete: 'CASCADE' });
Appointment.belongsTo(Service, { foreignKey: 'serviceId' });

Service.hasMany(Review, { foreignKey: 'serviceId', onDelete: 'CASCADE' });
Review.belongsTo(Service, { foreignKey: 'serviceId' });

// Payment Relationships
Ticket.hasOne(Payment, { foreignKey: 'ticketId', onDelete: 'SET NULL' });
Payment.belongsTo(Ticket, { foreignKey: 'ticketId' });

Appointment.hasOne(Payment, { foreignKey: 'appointmentId', onDelete: 'SET NULL' });
Payment.belongsTo(Appointment, { foreignKey: 'appointmentId' });

export {
  sequelize,
  User,
  Organization,
  Branch,
  Service,
  Queue,
  Ticket,
  Appointment,
  Notification,
  Payment,
  Review
};
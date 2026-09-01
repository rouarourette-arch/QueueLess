import { Appointment, Service, User, Notification } from '../models/index.js';
import { Op } from 'sequelize';

export const createAppointment = async (req, res) => {
  try {
    const { date, serviceId } = req.body;
    const userId = req.user.id;

    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const appointmentDate = new Date(date);
    if (appointmentDate <= new Date()) {
      return res.status(400).json({ success: false, message: 'Appointment date must be in the future.' });
    }

    // Check conflict
    const existingConflict = await Appointment.findOne({
      where: {
        serviceId,
        date: appointmentDate,
        status: { [Op.ne]: 'CANCELLED' }
      }
    });

    if (existingConflict) {
      return res.status(409).json({
        success: false,
        message: 'An appointment at this exact date and time already exists.'
      });
    }

    const appointment = await Appointment.create({
      date: appointmentDate,
      status: 'SCHEDULED',
      userId,
      serviceId
    });

    await Notification.create({
      userId,
      title: 'Appointment Booked',
      message: `Your appointment for ${service.name} on ${appointmentDate.toLocaleString()} is scheduled.`
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      where: { userId: req.user.id },
      include: [Service],
      order: [['date', 'ASC']]
    });

    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [
        { model: User, attributes: ['id', 'name', 'email', 'phone'] },
        Service
      ],
      order: [['date', 'ASC']]
    });

    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, {
      include: [User, Service]
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    return res.status(200).json({ success: true, appointment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByPk(req.params.id, { include: [Service] });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    await appointment.update({ status });

    await Notification.create({
      userId: appointment.userId,
      title: `Appointment ${status}`,
      message: `Your appointment status for ${appointment.Service.name} has been updated to ${status}.`
    });

    return res.status(200).json({
      success: true,
      message: `Appointment status updated to ${status}.`,
      appointment
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.userId !== req.user.id && !['ADMIN', 'STAFF'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this appointment.' });
    }

    await appointment.update({ status: 'CANCELLED' });

    await Notification.create({
      userId: appointment.userId,
      title: 'Appointment Cancelled',
      message: 'Your appointment has been cancelled.'
    });

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
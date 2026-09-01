import { Payment, Ticket, Appointment, User } from '../models/index.js';

export const createPayment = async (req, res) => {
  try {
    const { amount, ticketId, appointmentId } = req.body;
    const userId = req.user.id;

    if (amount === undefined || amount === null || !/^\d+(\.\d{1,3})?$/.test(String(amount)) || Number(amount) < 0) {
      return res.status(400).json({ success: false, message: 'Payment amount must be a non-negative value with up to three decimal places.' });
    }

    if (!ticketId && !appointmentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment must be associated with either a ticketId or an appointmentId.'
      });
    }

    const payment = await Payment.create({
      amount: Number(amount).toFixed(3),
      status: 'COMPLETED', // Simulated instant success
      userId,
      ticketId: ticketId || null,
      appointmentId: appointmentId || null
    });

    return res.status(201).json({
      success: true,
      message: 'Payment processed successfully (Simulated).',
      payment
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll({
      where: { userId: req.user.id },
      include: [Ticket, Appointment],
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({ success: true, payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll({
      include: [{ model: User, attributes: ['id', 'name', 'email'] }, Ticket, Appointment],
      order: [['createdAt', 'DESC']]
    });
    return res.status(200).json({ success: true, payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id, {
      include: [User, Ticket, Appointment]
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    if (payment.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this payment.' });
    }

    return res.status(200).json({ success: true, payment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePaymentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const payment = await Payment.findByPk(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    await payment.update({ status });

    return res.status(200).json({
      success: true,
      message: `Payment status updated to ${status}.`,
      payment
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

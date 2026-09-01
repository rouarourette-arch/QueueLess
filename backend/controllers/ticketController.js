import { Ticket, Queue, Service, User, Notification, Branch, sequelize } from '../models/index.js';
import { Op } from 'sequelize';

export const createTicket = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { serviceId, queueId } = req.body;
    const userId = req.user.id;

    const queue = await Queue.findByPk(queueId, { transaction: t });
    if (!queue) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Queue not found.' });
    }

    if (!queue.isActive) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Queue is currently inactive.' });
    }

    const service = await Service.findByPk(serviceId, { transaction: t });
    if (!service) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    if (!service.isAvailable) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Service is currently unavailable.' });
    }

    const branch = await Branch.findByPk(queue.branchId, { transaction: t });
    if (branch.organizationId !== service.organizationId) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'The selected service is not offered by this queue branch.' });
    }

    // Active waiting tickets count
    const activeWaitingCount = await Ticket.count({
      where: {
        queueId,
        status: 'WAITING'
      },
      transaction: t
    });

    const position = activeWaitingCount + 1;
    const totalTicketsToday = await Ticket.count({ transaction: t });
    const codePrefix = service.name.charAt(0).toUpperCase();
    const code = `${codePrefix}${100 + totalTicketsToday + 1}`;

    const ticket = await Ticket.create({
      code,
      position,
      status: 'WAITING',
      userId,
      serviceId,
      queueId
    }, { transaction: t });

    const estimatedWaitingTime = (position - 1) * service.duration;

    await t.commit();

    return res.status(201).json({
      success: true,
      message: 'Ticket created successfully.',
      ticket: {
        id: ticket.id,
        code: ticket.code,
        position: ticket.position,
        status: ticket.status,
        estimatedWaitingTime,
        createdAt: ticket.createdAt
      }
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id, {
      include: [
        { model: Service },
        { model: Queue },
        { model: User, attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    if (ticket.userId !== req.user.id && req.user.role === 'CLIENT') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this ticket.' });
    }

    if (req.user.role === 'STAFF' && ticket.Queue.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this ticket.' });
    }

    return res.status(200).json({ success: true, ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { userId: req.user.id },
      include: [Service, Queue],
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({ success: true, tickets });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getQueueTickets = async (req, res) => {
  try {
    const { queueId } = req.params;
    const tickets = await Ticket.findAll({
      where: { queueId },
      include: [
        { model: User, attributes: ['id', 'name', 'phone'] },
        Service
      ],
      order: [['position', 'ASC']]
    });

    return res.status(200).json({ success: true, tickets });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Workflow transitions
export const callTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (ticket.status !== 'WAITING') {
      return res.status(400).json({
        success: false,
        message: `Cannot call ticket from status ${ticket.status}. Must be WAITING.`
      });
    }

    await ticket.update({ status: 'CALLED' });

    // Send Notification
    await Notification.create({
      userId: ticket.userId,
      title: 'Your Ticket is Called!',
      message: `Ticket ${ticket.code} has been called. Please proceed to the service counter.`
    });

    return res.status(200).json({ success: true, message: 'Ticket status updated to CALLED.', ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const startService = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (ticket.status !== 'CALLED') {
      return res.status(400).json({
        success: false,
        message: `Cannot start service from status ${ticket.status}. Must be CALLED.`
      });
    }

    await ticket.update({ status: 'IN_SERVICE' });

    return res.status(200).json({ success: true, message: 'Ticket status updated to IN_SERVICE.', ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const completeTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (ticket.status !== 'IN_SERVICE') {
      return res.status(400).json({
        success: false,
        message: `Cannot complete ticket from status ${ticket.status}. Must be IN_SERVICE.`
      });
    }

    await ticket.update({ status: 'COMPLETED' });

    return res.status(200).json({ success: true, message: 'Ticket completed successfully.', ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const skipTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (!['WAITING', 'CALLED'].includes(ticket.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot skip ticket from status ${ticket.status}.`
      });
    }

    await ticket.update({ status: 'SKIPPED' });

    return res.status(200).json({ success: true, message: 'Ticket marked as SKIPPED.', ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (ticket.userId !== req.user.id && !['ADMIN', 'STAFF'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this ticket.' });
    }

    await ticket.update({ status: 'CANCELLED' });

    return res.status(200).json({ success: true, message: 'Ticket cancelled successfully.', ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const noShowTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (ticket.status !== 'CALLED') {
      return res.status(400).json({
        success: false,
        message: `Cannot mark NO_SHOW from status ${ticket.status}. Must be CALLED.`
      });
    }

    await ticket.update({ status: 'NO_SHOW' });

    return res.status(200).json({ success: true, message: 'Ticket marked as NO_SHOW.', ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getTickets = async (req, res) => {
  try {
    const where = req.user.role === 'STAFF' ? { '$Queue.branchId$': req.user.branchId } : {};
    const tickets = await Ticket.findAll({
      where,
      include: [
        { model: Queue, include: [{ model: Branch, attributes: [] }] },
        { model: Service },
        { model: User, attributes: ['id', 'name', 'phone'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    return res.status(200).json({ success: true, tickets });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

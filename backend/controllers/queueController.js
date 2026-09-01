import { Queue, Branch, Ticket, Service, Notification } from '../models/index.js';
import { Op } from 'sequelize';

const isUnauthorizedStaffQueue = (req, queue) => (
  req.user.role === 'STAFF' && (!req.user.branchId || queue.branchId !== req.user.branchId)
);

export const createQueue = async (req, res) => {
  try {
    const { name, branchId } = req.body;

    if (req.user.role === 'STAFF' && (!req.user.branchId || branchId !== req.user.branchId)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this branch.' });
    }

    const branch = await Branch.findByPk(branchId);
    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found.' });
    }

    const queue = await Queue.create({ name, branchId });

    return res.status(201).json({
      success: true,
      message: 'Queue created successfully.',
      queue
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getQueues = async (req, res) => {
  try {
    const { branchId } = req.query;
    const where = req.user.role === 'STAFF'
      ? { branchId: req.user.branchId || '__unassigned__' }
      : (branchId ? { branchId } : {});

    const queues = await Queue.findAll({
      where,
      include: [
        { model: Branch, attributes: ['id', 'name'] },
        { model: Ticket, attributes: ['id', 'code', 'status'], where: { status: { [Op.in]: ['WAITING', 'CALLED', 'IN_SERVICE'] } }, required: false }
      ]
    });

    const queueData = queues.map((queue) => {
      const tickets = queue.Tickets || [];
      return {
        ...queue.toJSON(),
        waitingCount: tickets.filter((ticket) => ticket.status === 'WAITING').length,
        currentTicket: tickets.find((ticket) => ['CALLED', 'IN_SERVICE'].includes(ticket.status))?.code || null
      };
    });

    return res.status(200).json({
      success: true,
      queues: queueData
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getQueueById = async (req, res) => {
  try {
    const queue = await Queue.findByPk(req.params.id, {
      include: [
        Branch,
        {
          model: Ticket,
          where: { status: ['WAITING', 'CALLED', 'IN_SERVICE'] },
          required: false,
          include: [Service]
        }
      ]
    });

    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found.' });
    }

    if (isUnauthorizedStaffQueue(req, queue)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this queue.' });
    }

    const waitingCount = await Ticket.count({
      where: { queueId: queue.id, status: 'WAITING' }
    });

    return res.status(200).json({
      success: true,
      queue,
      waitingTicketsCount: waitingCount
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateQueue = async (req, res) => {
  try {
    const { name, isActive } = req.body;
    const queue = await Queue.findByPk(req.params.id);

    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found.' });
    }

    if (isUnauthorizedStaffQueue(req, queue)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this queue.' });
    }

    await queue.update({ name, isActive });

    return res.status(200).json({
      success: true,
      message: 'Queue updated successfully.',
      queue
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteQueue = async (req, res) => {
  try {
    const queue = await Queue.findByPk(req.params.id);

    if (!queue) {
      return res.status(404).json({ success: false, message: 'Queue not found.' });
    }

    if (isUnauthorizedStaffQueue(req, queue)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this queue.' });
    }

    await queue.destroy();

    return res.status(200).json({
      success: true,
      message: 'Queue deleted successfully.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const callNextTicket = async (req, res) => {
  try {
    const queue = await Queue.findByPk(req.params.id);
    if (!queue) return res.status(404).json({ success: false, message: 'Queue not found.' });
    if (isUnauthorizedStaffQueue(req, queue)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this queue.' });
    }
    const ticket = await Ticket.findOne({ where: { queueId: queue.id, status: 'WAITING' }, order: [['position', 'ASC']] });
    if (!ticket) return res.status(404).json({ success: false, message: 'No waiting tickets in this queue.' });
    await ticket.update({ status: 'CALLED' });
    await Notification.create({ userId: ticket.userId, title: 'Your Ticket is Called!', message: `Ticket ${ticket.code} has been called. Please proceed to the service counter.` });
    return res.status(200).json({ success: true, ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

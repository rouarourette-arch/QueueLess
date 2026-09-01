import { Service, Organization, Ticket, Appointment, Review } from '../models/index.js';

export const createService = async (req, res) => {
  try {
    const { name, description, duration, price, organizationId } = req.body;

    if (!name?.trim() || !organizationId || !Number.isInteger(Number(duration)) || Number(duration) <= 0 || !/^\d+(\.\d{1,3})?$/.test(String(price)) || Number(price) < 0) {
      return res.status(400).json({ success: false, message: 'Name, organization, positive duration, and non-negative price are required.' });
    }

    const organization = await Organization.findByPk(organizationId);
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found.' });
    }

    const service = await Service.create({
      name,
      description,
      duration,
      price: Number(price).toFixed(3),
      organizationId
    });

    return res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      service
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getServices = async (req, res) => {
  try {
    const { organizationId } = req.query;
    const where = organizationId ? { organizationId } : {};

    const services = await Service.findAll({
      where,
      include: [{ model: Organization, attributes: ['id', 'name'] }]
    });

    return res.status(200).json({
      success: true,
      services
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id, {
      include: [Organization]
    });

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    return res.status(200).json({
      success: true,
      service
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const { name, description, duration, price, isAvailable, organizationId } = req.body;
    const updates = {};
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) return res.status(400).json({ success: false, message: 'Service name is required.' });
      updates.name = name.trim();
    }
    if (description !== undefined) updates.description = description;
    if (duration !== undefined) {
      if (!Number.isInteger(Number(duration)) || Number(duration) <= 0) return res.status(400).json({ success: false, message: 'Duration must be a positive number.' });
      updates.duration = Number(duration);
    }
    if (price !== undefined) {
      if (!/^\d+(\.\d{1,3})?$/.test(String(price)) || Number(price) < 0) return res.status(400).json({ success: false, message: 'Price must be zero or greater with up to three decimal places.' });
      updates.price = Number(price).toFixed(3);
    }
    if (isAvailable !== undefined) updates.isAvailable = Boolean(isAvailable);
    if (organizationId !== undefined) {
      const organization = await Organization.findByPk(organizationId);
      if (!organization) return res.status(404).json({ success: false, message: 'Organization not found.' });
      updates.organizationId = organizationId;
    }
    if (!Object.keys(updates).length) return res.status(400).json({ success: false, message: 'No service changes were provided.' });
    await service.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Service updated successfully.',
      service
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const [ticketCount, appointmentCount, reviewCount] = await Promise.all([
      Ticket.count({ where: { serviceId: service.id } }),
      Appointment.count({ where: { serviceId: service.id } }),
      Review.count({ where: { serviceId: service.id } })
    ]);
    if (ticketCount || appointmentCount || reviewCount) {
      return res.status(409).json({ success: false, message: 'This service cannot be deleted because it is used by existing tickets, appointments, or reviews.' });
    }

    await service.destroy();

    return res.status(200).json({
      success: true,
      message: 'Service deleted successfully.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
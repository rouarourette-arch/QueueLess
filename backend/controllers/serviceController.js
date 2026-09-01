import { Service, Organization } from '../models/index.js';

export const createService = async (req, res) => {
  try {
    const { name, description, duration, price, organizationId } = req.body;

    const organization = await Organization.findByPk(organizationId);
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found.' });
    }

    const service = await Service.create({
      name,
      description,
      duration,
      price,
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
    const { name, description, duration, price, isAvailable } = req.body;
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    await service.update({ name, description, duration, price, isAvailable });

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

    await service.destroy();

    return res.status(200).json({
      success: true,
      message: 'Service deleted successfully.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
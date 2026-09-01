import { Organization, Branch, Service } from '../models/index.js';

export const createOrganization = async (req, res) => {
  try {
    const { name, description, logo } = req.body;

    const organization = await Organization.create({ name, description, logo });

    return res.status(201).json({
      success: true,
      message: 'Organization created successfully.',
      organization
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrganizations = async (req, res) => {
  try {
    const organizations = await Organization.findAll({
      include: [
        { model: Branch, attributes: ['id', 'name', 'address'] },
        { model: Service, attributes: ['id', 'name', 'price', 'duration'] }
      ]
    });

    return res.status(200).json({
      success: true,
      organizations
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrganizationById = async (req, res) => {
  try {
    const organization = await Organization.findByPk(req.params.id, {
      include: [Branch, Service]
    });

    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found.' });
    }

    return res.status(200).json({
      success: true,
      organization
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOrganization = async (req, res) => {
  try {
    const { name, description, logo } = req.body;
    const organization = await Organization.findByPk(req.params.id);

    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found.' });
    }

    await organization.update({ name, description, logo });

    return res.status(200).json({
      success: true,
      message: 'Organization updated successfully.',
      organization
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOrganization = async (req, res) => {
  try {
    const organization = await Organization.findByPk(req.params.id);

    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found.' });
    }

    await organization.destroy();

    return res.status(200).json({
      success: true,
      message: 'Organization deleted successfully.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
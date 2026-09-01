import { Branch, Organization, User, Queue } from '../models/index.js';

export const createBranch = async (req, res) => {
  try {
    const { name, address, workingHours, organizationId } = req.body;

    const organization = await Organization.findByPk(organizationId);
    if (!organization) {
      return res.status(404).json({ success: false, message: 'Organization not found.' });
    }

    const branch = await Branch.create({ name, address, workingHours, organizationId });

    return res.status(201).json({
      success: true,
      message: 'Branch created successfully.',
      branch
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getBranches = async (req, res) => {
  try {
    const { organizationId } = req.query;
    const where = organizationId ? { organizationId } : {};

    const branches = await Branch.findAll({
      where,
      include: [
        { model: Organization, attributes: ['id', 'name'] },
        { model: Queue, attributes: ['id', 'name', 'isActive'] }
      ]
    });

    return res.status(200).json({
      success: true,
      branches
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getBranchById = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.id, {
      include: [
        Organization,
        Queue,
        { model: User, attributes: ['id', 'name', 'email', 'role'] }
      ]
    });

    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found.' });
    }

    return res.status(200).json({
      success: true,
      branch
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBranch = async (req, res) => {
  try {
    const { name, address, workingHours } = req.body;
    const branch = await Branch.findByPk(req.params.id);

    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found.' });
    }

    await branch.update({ name, address, workingHours });

    return res.status(200).json({
      success: true,
      message: 'Branch updated successfully.',
      branch
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBranch = async (req, res) => {
  try {
    const branch = await Branch.findByPk(req.params.id);

    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found.' });
    }

    await branch.destroy();

    return res.status(200).json({
      success: true,
      message: 'Branch deleted successfully.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const assignStaffToBranch = async (req, res) => {
  try {
    const { userId, branchId } = req.body;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const branch = await Branch.findByPk(branchId);
    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found.' });
    }

    await user.update({ branchId, role: 'STAFF' });

    return res.status(200).json({
      success: true,
      message: 'Staff assigned to branch successfully.',
      user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
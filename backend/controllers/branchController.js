import { Branch, Organization, User, Queue } from '../models/index.js';

export const createBranch = async (req, res) => {
  try {
    const { name, address, workingHours, organizationId } = req.body;

    if (!name?.trim() || !address?.trim() || !organizationId) {
      return res.status(400).json({ success: false, message: 'Name, address, and organization are required.' });
    }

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
    const branch = await Branch.findByPk(req.params.id);

    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found.' });
    }

    const { name, address, workingHours, organizationId } = req.body;
    const updates = {};
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) return res.status(400).json({ success: false, message: 'Branch name is required.' });
      updates.name = name.trim();
    }
    if (address !== undefined) {
      if (typeof address !== 'string' || !address.trim()) return res.status(400).json({ success: false, message: 'Branch address is required.' });
      updates.address = address.trim();
    }
    if (workingHours !== undefined) updates.workingHours = workingHours;
    if (organizationId !== undefined) {
      const organization = await Organization.findByPk(organizationId);
      if (!organization) return res.status(404).json({ success: false, message: 'Organization not found.' });
      updates.organizationId = organizationId;
    }
    if (!Object.keys(updates).length) return res.status(400).json({ success: false, message: 'No branch changes were provided.' });
    await branch.update(updates);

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

    const [queueCount, userCount] = await Promise.all([
      Queue.count({ where: { branchId: branch.id } }),
      User.count({ where: { branchId: branch.id } })
    ]);
    if (queueCount || userCount) {
      return res.status(409).json({ success: false, message: 'This branch cannot be deleted while it has assigned queues or staff. Reassign them first.' });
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
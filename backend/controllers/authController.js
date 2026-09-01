import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Branch } from '../models/index.js';

// =========================
// REGISTER
// =========================
export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.'
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already in use.'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create CLIENT by default
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone: phone || null,
      role: 'CLIENT'
    });

    const userResponse = user.toJSON();
    delete userResponse.password;

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: userResponse
    });

  } catch (error) {
    console.error('Register Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error during registration.'
    });
  }
};


// =========================
// LOGIN
// =========================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!process.env.JWT_SECRET) {
      console.error('Login Error: JWT_SECRET is not configured.');
      return res.status(500).json({
        success: false,
        message: 'Server authentication is not configured.'
      });
    }

    const user = await User.scope('withPassword').findOne({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    });

    const userResponse = user.toJSON();
    delete userResponse.password;

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: userResponse
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: 'Server error during login.'
    });
  }
};
// =========================
// GET CURRENT USER
// =========================
export const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: {
        exclude: ['password']
      },
      include: [
        {
          model: Branch,
          attributes: ['id', 'name']
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error('Profile Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error fetching profile.'
    });
  }
};


// =========================
// LOGOUT
// =========================
export const logout = async (req, res) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax'
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });

  } catch (error) {
    console.error('Logout Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error during logout.'
    });
  }
};


// =========================
// GET ALL USERS
// =========================
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: {
        exclude: ['password']
      },
      include: [
        {
          model: Branch,
          attributes: ['id', 'name']
        }
      ]
    });

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    console.error('Get Users Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error fetching users.'
    });
  }
};


// =========================
// DELETE USER
// =========================
export const updateUser = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['CLIENT', 'STAFF', 'ADMIN'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid user role.' });
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    await user.update({ role });
    const userResponse = user.toJSON();
    delete userResponse.password;
    return res.status(200).json({ success: true, user: userResponse });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error updating user.' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    await user.destroy();

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.'
    });

  } catch (error) {
    console.error('Delete User Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error deleting user.'
    });
  }
};

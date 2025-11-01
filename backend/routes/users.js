const express = require('express');
const router = express.Router();
const User = require('../models/User');
const SimpleModels = require('../models/SimpleModels');
const { authMiddleware, checkRole } = require('../middleware/auth');
const { userValidation, validate } = require('../middleware/validation');

// @route   GET /api/users
// @desc    Get all users
// @access  Private (Admin, Lecturer)
router.get('/', authMiddleware, checkRole('admin', 'lecturer', 'teacher'), async (req, res) => {
  try {
    const { role, is_active, search } = req.query;
    
    const filters = {};
    if (role) filters.role = role;
    if (is_active !== undefined) filters.is_active = is_active === 'true';
    if (search) filters.search = search;

    const users = await SimpleModels.getAllUsers(filters);

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/users/statistics
// @desc    Get user statistics
// @access  Private (Admin)
router.get('/statistics', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    // Get simple statistics from users
    const users = await SimpleModels.getAllUsers();
    
    const stats = {
      total_users: users.length,
      total_students: users.filter(u => u.role === 'student').length,
      total_lecturers: users.filter(u => u.role === 'lecturer').length,
      total_admins: users.filter(u => u.role === 'admin').length,
      active_users: users.filter(u => u.is_active).length
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/users
// @desc    Create new user
// @access  Private (Admin)
router.post('/', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    const { username, email } = req.body;

    // Check if user already exists
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username already exists' 
      });
    }

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email already exists' 
      });
    }

    // Create user
    const userId = await User.create(req.body);
    const user = await User.findById(userId);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Only admin or the user themselves can view details
    if (req.user.role !== 'admin' && req.user.id !== parseInt(req.params.id)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private (Admin or own account)
router.put('/:id', authMiddleware, userValidation.update, validate, async (req, res) => {
  try {
    // Only admin or the user themselves can update
    if (req.user.role !== 'admin' && req.user.id !== parseInt(req.params.id)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    const updated = await User.update(req.params.id, req.body);

    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found or no changes made' 
      });
    }

    const user = await User.findById(req.params.id);

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Private (Admin only)
router.delete('/:id', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    const deleted = await User.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;


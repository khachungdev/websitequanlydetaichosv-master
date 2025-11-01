const express = require('express');
const router = express.Router();
const Period = require('../models/Period');
const { authMiddleware, checkRole } = require('../middleware/auth');

// @route   GET /api/periods
// @desc    Get all periods
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { is_active } = req.query;
    
    const filters = {};
    if (is_active !== undefined) filters.is_active = is_active === 'true';

    const periods = await Period.findAll(filters);

    res.json({
      success: true,
      data: periods
    });
  } catch (error) {
    console.error('Get periods error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/periods/active
// @desc    Get current active period
// @access  Private
router.get('/active', authMiddleware, async (req, res) => {
  try {
    const period = await Period.getActivePeriod();

    if (!period) {
      return res.status(404).json({ 
        success: false, 
        message: 'No active registration period' 
      });
    }

    res.json({
      success: true,
      data: period
    });
  } catch (error) {
    console.error('Get active period error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/periods/:id
// @desc    Get period by ID
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const period = await Period.findById(req.params.id);

    if (!period) {
      return res.status(404).json({ 
        success: false, 
        message: 'Period not found' 
      });
    }

    res.json({
      success: true,
      data: period
    });
  } catch (error) {
    console.error('Get period error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/periods/:id/statistics
// @desc    Get period statistics
// @access  Private
router.get('/:id/statistics', authMiddleware, async (req, res) => {
  try {
    const stats = await Period.getStatistics(req.params.id);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get period statistics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/periods
// @desc    Create new period
// @access  Private (Admin)
router.post('/', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    const periodData = {
      ...req.body,
      created_by: req.user.id
    };

    const periodId = await Period.create(periodData);
    const period = await Period.findById(periodId);

    res.status(201).json({
      success: true,
      message: 'Period created successfully',
      data: period
    });
  } catch (error) {
    console.error('Create period error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/periods/:id
// @desc    Update period
// @access  Private (Admin)
router.put('/:id', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    const updated = await Period.update(req.params.id, req.body);

    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: 'Period not found or no changes made' 
      });
    }

    const period = await Period.findById(req.params.id);

    res.json({
      success: true,
      message: 'Period updated successfully',
      data: period
    });
  } catch (error) {
    console.error('Update period error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   DELETE /api/periods/:id
// @desc    Delete period
// @access  Private (Admin)
router.delete('/:id', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    const deleted = await Period.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Period not found' 
      });
    }

    res.json({
      success: true,
      message: 'Period deleted successfully'
    });
  } catch (error) {
    console.error('Delete period error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;


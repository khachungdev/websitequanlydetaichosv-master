const express = require('express');
const router = express.Router();
const SimpleModels = require('../models/SimpleModels');
const { authMiddleware, checkRole } = require('../middleware/auth');

// @route   GET /api/periods
// @desc    Get all periods
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const periods = await SimpleModels.getAllPeriods();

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
    const period = await SimpleModels.getActivePeriod();

    // Return null data instead of 404 when no active period
    res.json({
      success: true,
      data: period || null,
      message: period ? 'Active period found' : 'No active registration period'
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
    const periods = await SimpleModels.getAllPeriods();
    const period = periods.find(p => p.id == req.params.id);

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

// @route   POST /api/periods
// @desc    Create new period
// @access  Private (Admin)
router.post('/', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    const periodData = {
      ...req.body,
      created_by: req.user.id
    };

    const periodId = await SimpleModels.createPeriod(periodData);
    
    // Get the created period with full details
    const periods = await SimpleModels.getAllPeriods();
    const newPeriod = periods.find(p => p.id === periodId);

    res.status(201).json({
      success: true,
      message: 'Period created successfully',
      data: newPeriod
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
    const updated = await SimpleModels.updatePeriod(req.params.id, req.body);
    
    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: 'Period not found or no changes made' 
      });
    }

    res.json({
      success: true,
      message: 'Period updated successfully'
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
    const deleted = await SimpleModels.deletePeriod(req.params.id);
    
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

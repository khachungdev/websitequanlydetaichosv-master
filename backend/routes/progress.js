const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const { authMiddleware } = require('../middleware/auth');

// @route   GET /api/progress
// @desc    Get progress updates
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {};

    if (req.user.role === 'student') {
      filters.student_id = req.user.id;
    } else if (req.user.role === 'lecturer') {
      filters.lecturer_id = req.user.id;
    }

    const progress = await Progress.findAll(filters);

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/progress/registration/:registrationId
// @desc    Get progress by registration
// @access  Private
router.get('/registration/:registrationId', authMiddleware, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.registrationId);

    if (!registration) {
      return res.status(404).json({ 
        success: false, 
        message: 'Registration not found' 
      });
    }

    // Check access
    if (req.user.role === 'student' && registration.student_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    if (req.user.role === 'lecturer' && registration.lecturer_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    const progress = await Progress.findByRegistration(req.params.registrationId);

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    console.error('Get progress by registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/progress
// @desc    Create progress update
// @access  Private (Student)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { registration_id, title, description, progress_percentage } = req.body;

    // Verify registration exists and student owns it
    const registration = await Registration.findById(registration_id);

    if (!registration) {
      return res.status(404).json({ 
        success: false, 
        message: 'Registration not found' 
      });
    }

    if (req.user.role === 'student' && registration.student_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    if (registration.status !== 'approved') {
      return res.status(400).json({ 
        success: false, 
        message: 'Can only add progress to approved registrations' 
      });
    }

    const progressId = await Progress.create({
      registration_id,
      title,
      description,
      progress_percentage,
      submitted_by: req.user.id
    });

    // Notify lecturer
    await Notification.create({
      user_id: registration.lecturer_id,
      title: 'Cập nhật tiến độ mới',
      message: `Sinh viên ${registration.student_name} đã cập nhật tiến độ: ${title}`,
      type: 'info',
      related_type: 'registration',
      related_id: registration_id
    });

    res.status(201).json({
      success: true,
      message: 'Progress update created successfully',
      data: { id: progressId }
    });
  } catch (error) {
    console.error('Create progress error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   DELETE /api/progress/:id
// @desc    Delete progress update
// @access  Private (Admin or creator)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Only admin can delete for now (can be extended)
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    const deleted = await Progress.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Progress update not found' 
      });
    }

    res.json({
      success: true,
      message: 'Progress update deleted'
    });
  } catch (error) {
    console.error('Delete progress error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;


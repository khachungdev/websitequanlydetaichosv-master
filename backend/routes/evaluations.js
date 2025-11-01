const express = require('express');
const router = express.Router();
const Evaluation = require('../models/Evaluation');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const { authMiddleware, checkRole } = require('../middleware/auth');

// @route   GET /api/evaluations/registration/:registrationId
// @desc    Get evaluation by registration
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

    const evaluation = await Evaluation.findByRegistration(req.params.registrationId);

    res.json({
      success: true,
      data: evaluation || null
    });
  } catch (error) {
    console.error('Get evaluation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/evaluations/lecturer
// @desc    Get all evaluations by lecturer
// @access  Private (Lecturer)
router.get('/lecturer', authMiddleware, checkRole('lecturer'), async (req, res) => {
  try {
    const evaluations = await Evaluation.findByLecturer(req.user.id);

    res.json({
      success: true,
      data: evaluations
    });
  } catch (error) {
    console.error('Get lecturer evaluations error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/evaluations
// @desc    Create or update evaluation
// @access  Private (Lecturer, Admin)
router.post('/', authMiddleware, checkRole('lecturer', 'admin'), async (req, res) => {
  try {
    const { registration_id, score, feedback } = req.body;

    // Verify registration
    const registration = await Registration.findById(registration_id);

    if (!registration) {
      return res.status(404).json({ 
        success: false, 
        message: 'Registration not found' 
      });
    }

    // Check if lecturer owns this registration
    if (req.user.role === 'lecturer' && registration.lecturer_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    if (registration.status !== 'approved') {
      return res.status(400).json({ 
        success: false, 
        message: 'Can only evaluate approved registrations' 
      });
    }

    const evaluationId = await Evaluation.createOrUpdate({
      registration_id,
      lecturer_id: req.user.id,
      score,
      feedback
    });

    // Notify student
    await Notification.create({
      user_id: registration.student_id,
      title: 'Đánh giá mới',
      message: `Giảng viên đã đánh giá đề tài của bạn. Điểm: ${score}`,
      type: 'success',
      related_type: 'evaluation',
      related_id: evaluationId
    });

    res.status(201).json({
      success: true,
      message: 'Evaluation saved successfully',
      data: { id: evaluationId }
    });
  } catch (error) {
    console.error('Create evaluation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   DELETE /api/evaluations/:id
// @desc    Delete evaluation
// @access  Private (Admin only)
router.delete('/:id', authMiddleware, checkRole('admin'), async (req, res) => {
  try {
    const deleted = await Evaluation.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Evaluation not found' 
      });
    }

    res.json({
      success: true,
      message: 'Evaluation deleted'
    });
  } catch (error) {
    console.error('Delete evaluation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;


const express = require('express');
const router = express.Router();
const SimpleModels = require('../models/SimpleModels');
const SimpleRegistration = require('../models/SimpleRegistration');
const { authMiddleware, checkRole } = require('../middleware/auth');
const { notifyRegistrationStatusChange } = require('../utils/notificationHelper');

// @route   GET /api/registrations
// @desc    Get all registrations
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { student_id, teacher_id, status } = req.query;
    
    const filters = {};
    if (student_id) filters.student_id = student_id;
    if (teacher_id) filters.teacher_id = teacher_id;
    if (status) filters.status = status;

    // Role-based filtering
    if (req.user.role === 'student') {
      filters.student_id = req.user.id;
    } else if (req.user.role === 'lecturer' || req.user.role === 'teacher') {
      filters.teacher_id = req.user.id;
    }

    const registrations = await SimpleModels.getAllRegistrations(filters);

    res.json({
      success: true,
      data: registrations
    });
  } catch (error) {
    console.error('Get registrations error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/registrations/statistics
// @desc    Get registration statistics
// @access  Private
router.get('/statistics', authMiddleware, async (req, res) => {
  try {
    const filters = {};
    
    if (req.user.role === 'lecturer' || req.user.role === 'teacher') {
      filters.teacher_id = req.user.id;
    }

    const stats = await SimpleRegistration.getStatistics(filters);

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

// @route   POST /api/registrations
// @desc    Create new registration
// @access  Private (Student)
router.post('/', authMiddleware, checkRole('student'), async (req, res) => {
  try {
    const { topic_id, notes, period_id } = req.body;

    const registrationId = await SimpleModels.createRegistration({
      student_id: req.user.id,
      topic_id,
      notes,
      period_id
    });

    res.status(201).json({
      success: true,
      message: 'Registration submitted successfully',
      data: { id: registrationId }
    });
  } catch (error) {
    console.error('Create registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/registrations/:id/status
// @desc    Update registration status (approve/reject)
// @access  Private (Lecturer, Admin)
router.put('/:id/status', authMiddleware, checkRole('lecturer', 'teacher', 'admin'), async (req, res) => {
  try {
    const { status, rejection_reason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status' 
      });
    }

    await SimpleModels.updateRegistrationStatus(req.params.id, status, rejection_reason);

    res.json({
      success: true,
      message: `Registration ${status} successfully`
    });
  } catch (error) {
    console.error('Update registration status error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/registrations/:id/approve
// @desc    Approve registration
// @access  Private (Lecturer, Admin)
router.put('/:id/approve', authMiddleware, checkRole('lecturer', 'teacher', 'admin'), async (req, res) => {
  try {
    // Cập nhật trạng thái đăng ký
    await SimpleModels.updateRegistrationStatus(req.params.id, 'approved');

    // Lấy thông tin đăng ký để gửi thông báo
    const registrations = await SimpleModels.getAllRegistrations({ id: req.params.id });
    if (registrations.length > 0) {
      const registration = registrations[0];
      await notifyRegistrationStatusChange(registration, 'approved');
    }

    res.json({
      success: true,
      message: 'Registration approved successfully'
    });
  } catch (error) {
    console.error('Approve registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/registrations/:id/reject
// @desc    Reject registration
// @access  Private (Lecturer, Admin)
router.put('/:id/reject', authMiddleware, checkRole('lecturer', 'teacher', 'admin'), async (req, res) => {
  try {
    const { reason } = req.body;
    
    // Cập nhật trạng thái đăng ký
    await SimpleModels.updateRegistrationStatus(req.params.id, 'rejected', reason);

    // Lấy thông tin đăng ký để gửi thông báo
    const registrations = await SimpleModels.getAllRegistrations({ id: req.params.id });
    if (registrations.length > 0) {
      const registration = registrations[0];
      await notifyRegistrationStatusChange(registration, 'rejected', reason);
    }

    res.json({
      success: true,
      message: 'Registration rejected successfully'
    });
  } catch (error) {
    console.error('Reject registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;

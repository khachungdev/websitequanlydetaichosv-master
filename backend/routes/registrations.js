const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');
const SimpleRegistration = require('../models/SimpleRegistration');
const Topic = require('../models/Topic');
const Notification = require('../models/Notification');
const { authMiddleware, checkRole } = require('../middleware/auth');
const { registrationValidation, validate } = require('../middleware/validation');

// @route   GET /api/registrations
// @desc    Get all registrations
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { student_id, lecturer_id, topic_id, period_id, status } = req.query;
    
    const filters = {};
    if (student_id) filters.student_id = student_id;
    if (lecturer_id) filters.lecturer_id = lecturer_id;
    if (topic_id) filters.topic_id = topic_id;
    if (period_id) filters.period_id = period_id;
    if (status) filters.status = status;

    // Role-based filtering
    if (req.user.role === 'student') {
      filters.student_id = req.user.id;
    } else if (req.user.role === 'lecturer') {
      filters.lecturer_id = req.user.id;
    }

    const registrations = await Registration.findAll(filters);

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
    
    if (req.user.role === 'lecturer') {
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

// @route   GET /api/registrations/:id
// @desc    Get registration by ID
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ 
        success: false, 
        message: 'Registration not found' 
      });
    }

    // Check access rights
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

    res.json({
      success: true,
      data: registration
    });
  } catch (error) {
    console.error('Get registration error:', error);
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
router.post('/', authMiddleware, checkRole('student'), registrationValidation.create, validate, async (req, res) => {
  try {
    const { topic_id, period_id, notes } = req.body;

    // Check if topic exists and is available
    const topic = await Topic.findById(topic_id);
    if (!topic) {
      return res.status(404).json({ 
        success: false, 
        message: 'Topic not found' 
      });
    }

    if (topic.status !== 'open') {
      return res.status(400).json({ 
        success: false, 
        message: 'Topic is not available for registration' 
      });
    }

    if (topic.current_students >= topic.max_students) {
      return res.status(400).json({ 
        success: false, 
        message: 'Topic is full' 
      });
    }

    // Check if student already registered for this period
    if (period_id) {
      const existing = await Registration.checkExistingRegistration(req.user.id, period_id);
      if (existing) {
        return res.status(400).json({ 
          success: false, 
          message: 'You have already registered for a topic in this period' 
        });
      }
    }

    // Create registration
    const registrationId = await Registration.create({
      student_id: req.user.id,
      topic_id,
      period_id,
      notes
    });

    // Increment topic student count
    await Topic.incrementStudents(topic_id);

    // Create notification for lecturer
    await Notification.create({
      user_id: topic.lecturer_id,
      title: 'Đăng ký đề tài mới',
      message: `Sinh viên đã đăng ký đề tài: ${topic.title}`,
      type: 'info',
      related_type: 'registration',
      related_id: registrationId
    });

    const registration = await Registration.findById(registrationId);

    res.status(201).json({
      success: true,
      message: 'Registration submitted successfully',
      data: registration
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
router.put('/:id/status', authMiddleware, checkRole('lecturer', 'admin'), async (req, res) => {
  try {
    const { status, rejection_reason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status' 
      });
    }

    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ 
        success: false, 
        message: 'Registration not found' 
      });
    }

    // Check if lecturer owns this topic
    if (req.user.role === 'lecturer' && registration.lecturer_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    // Update status
    await Registration.updateStatus(req.params.id, status, { rejection_reason });

    // If rejected, decrement topic student count
    if (status === 'rejected' && registration.status !== 'rejected') {
      await Topic.decrementStudents(registration.topic_id);
    }

    // Create notification for student
    const notificationMessage = status === 'approved' 
      ? `Đăng ký đề tài "${registration.topic_title}" đã được chấp nhận`
      : `Đăng ký đề tài "${registration.topic_title}" đã bị từ chối${rejection_reason ? ': ' + rejection_reason : ''}`;

    await Notification.create({
      user_id: registration.student_id,
      title: status === 'approved' ? 'Đăng ký được duyệt' : 'Đăng ký bị từ chối',
      message: notificationMessage,
      type: status === 'approved' ? 'success' : 'warning',
      related_type: 'registration',
      related_id: registration.id
    });

    const updatedRegistration = await Registration.findById(req.params.id);

    res.json({
      success: true,
      message: `Registration ${status} successfully`,
      data: updatedRegistration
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

// @route   DELETE /api/registrations/:id
// @desc    Cancel registration
// @access  Private (Student owner or Admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ 
        success: false, 
        message: 'Registration not found' 
      });
    }

    // Only student who created or admin can delete
    if (req.user.role !== 'admin' && registration.student_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    // Cannot cancel approved registration (business rule)
    if (registration.status === 'approved') {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot cancel approved registration. Please contact your lecturer.' 
      });
    }

    // Decrement topic student count
    await Topic.decrementStudents(registration.topic_id);

    // Delete registration
    await Registration.delete(req.params.id);

    res.json({
      success: true,
      message: 'Registration cancelled successfully'
    });
  } catch (error) {
    console.error('Delete registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;


const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const { authMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// @route   GET /api/reports
// @desc    Get reports
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {};

    if (req.user.role === 'student') {
      filters.student_id = req.user.id;
    } else if (req.user.role === 'lecturer') {
      filters.lecturer_id = req.user.id;
    }

    const reports = await Report.findAll(filters);

    res.json({
      success: true,
      data: reports
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/reports/registration/:registrationId
// @desc    Get reports by registration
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

    const reports = await Report.findByRegistration(req.params.registrationId);

    res.json({
      success: true,
      data: reports
    });
  } catch (error) {
    console.error('Get reports by registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/reports
// @desc    Upload report
// @access  Private (Student)
router.post('/', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    const { registration_id, title, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded' 
      });
    }

    // Verify registration
    const registration = await Registration.findById(registration_id);

    if (!registration) {
      return res.status(404).json({ 
        success: false, 
        message: 'Registration not found' 
      });
    }

    if (req.user.role === 'student' && registration.student_id !== req.user.id) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    if (registration.status !== 'approved') {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ 
        success: false, 
        message: 'Can only upload reports for approved registrations' 
      });
    }

    const reportId = await Report.create({
      registration_id,
      title,
      description,
      file_path: req.file.path,
      file_name: req.file.originalname,
      file_size: req.file.size,
      submitted_by: req.user.id
    });

    // Notify lecturer
    await Notification.create({
      user_id: registration.lecturer_id,
      title: 'Báo cáo mới',
      message: `Sinh viên ${registration.student_name} đã nộp báo cáo: ${title}`,
      type: 'info',
      related_type: 'report',
      related_id: reportId
    });

    res.status(201).json({
      success: true,
      message: 'Report uploaded successfully',
      data: { id: reportId }
    });
  } catch (error) {
    // Delete uploaded file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    console.error('Upload report error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/reports/download/:id
// @desc    Download report file
// @access  Private
router.get('/download/:id', authMiddleware, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ 
        success: false, 
        message: 'Report not found' 
      });
    }

    // Check if file exists
    if (!fs.existsSync(report.file_path)) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found' 
      });
    }

    res.download(report.file_path, report.file_name);
  } catch (error) {
    console.error('Download report error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   DELETE /api/reports/:id
// @desc    Delete report
// @access  Private (Student owner or Admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ 
        success: false, 
        message: 'Report not found' 
      });
    }

    // Check access (only admin or report owner can delete)
    if (req.user.role !== 'admin' && report.submitted_by !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    // Delete file
    if (fs.existsSync(report.file_path)) {
      fs.unlinkSync(report.file_path);
    }

    // Delete record
    await Report.delete(req.params.id);

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;


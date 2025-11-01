const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');
const SimpleTopic = require('../models/SimpleTopic');
const { authMiddleware, checkRole } = require('../middleware/auth');
const { topicValidation, validate } = require('../middleware/validation');

// @route   GET /api/topics
// @desc    Get all topics
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { lecturer_id, period_id, status, is_internship, search } = req.query;
    
    const filters = {};
    if (lecturer_id) filters.lecturer_id = lecturer_id;
    if (period_id) filters.period_id = period_id;
    if (status) filters.status = status;
    if (is_internship !== undefined) filters.is_internship = is_internship === 'true';
    if (search) filters.search = search;

    // If lecturer, only show their topics unless querying all
    if (req.user.role === 'lecturer' && !lecturer_id) {
      filters.lecturer_id = req.user.id;
    }

    const topics = await Topic.findAll(filters);

    res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    console.error('Get topics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/topics/available
// @desc    Get available topics for registration
// @access  Private (Student)
router.get('/available', authMiddleware, checkRole('student'), async (req, res) => {
  try {
    const { period_id } = req.query;
    const topics = await Topic.getAvailableTopics(period_id);

    res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    console.error('Get available topics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/topics/statistics
// @desc    Get topic statistics
// @access  Private
router.get('/statistics', authMiddleware, async (req, res) => {
  try {
    let teacherId = null;
    
    // If lecturer, get their own statistics
    if (req.user.role === 'lecturer') {
      teacherId = req.user.id;
    }

    const stats = await SimpleTopic.getStatistics(teacherId);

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

// @route   GET /api/topics/:id
// @desc    Get topic by ID
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ 
        success: false, 
        message: 'Topic not found' 
      });
    }

    res.json({
      success: true,
      data: topic
    });
  } catch (error) {
    console.error('Get topic error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/topics
// @desc    Create new topic
// @access  Private (Lecturer, Admin)
router.post('/', authMiddleware, checkRole('lecturer', 'admin'), topicValidation.create, validate, async (req, res) => {
  try {
    // If lecturer, set lecturer_id to current user
    if (req.user.role === 'lecturer') {
      req.body.lecturer_id = req.user.id;
    }

    const topicId = await Topic.create(req.body);
    const topic = await Topic.findById(topicId);

    res.status(201).json({
      success: true,
      message: 'Topic created successfully',
      data: topic
    });
  } catch (error) {
    console.error('Create topic error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/topics/:id
// @desc    Update topic
// @access  Private (Topic owner or Admin)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ 
        success: false, 
        message: 'Topic not found' 
      });
    }

    // Check if user is owner or admin
    if (req.user.role !== 'admin' && topic.lecturer_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    const updated = await Topic.update(req.params.id, req.body);

    if (!updated) {
      return res.status(400).json({ 
        success: false, 
        message: 'No changes made' 
      });
    }

    const updatedTopic = await Topic.findById(req.params.id);

    res.json({
      success: true,
      message: 'Topic updated successfully',
      data: updatedTopic
    });
  } catch (error) {
    console.error('Update topic error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   DELETE /api/topics/:id
// @desc    Delete topic
// @access  Private (Topic owner or Admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      return res.status(404).json({ 
        success: false, 
        message: 'Topic not found' 
      });
    }

    // Check if user is owner or admin
    if (req.user.role !== 'admin' && topic.lecturer_id !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    // Check if topic has registrations
    if (topic.current_students > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot delete topic with existing registrations' 
      });
    }

    const deleted = await Topic.delete(req.params.id);

    res.json({
      success: true,
      message: 'Topic deleted successfully'
    });
  } catch (error) {
    console.error('Delete topic error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;


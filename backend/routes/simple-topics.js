const express = require('express');
const router = express.Router();
const SimpleModels = require('../models/SimpleModels');
const SimpleTopic = require('../models/SimpleTopic');
const { authMiddleware, checkRole } = require('../middleware/auth');
const { notifyNewTopic, notifyTopicUpdate } = require('../utils/notificationHelper');

// @route   GET /api/topics
// @desc    Get all topics
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { teacher_id, status, search } = req.query;
    
    const filters = {};
    if (teacher_id) filters.teacher_id = teacher_id;
    if (status) filters.status = status;
    if (search) filters.search = search;

    // Nếu có tham số view_all=true, cho phép xem tất cả đề tài
    const viewAll = req.query.view_all === 'true';
    
    // If lecturer/teacher, only show their topics unless view_all=true
    if ((req.user.role === 'lecturer' || req.user.role === 'teacher') && !viewAll) {
      filters.teacher_id = req.user.id;
      console.log(`Filtering topics for teacher_id: ${req.user.id}, role: ${req.user.role}`);
    } else if (viewAll) {
      console.log(`Showing all topics for ${req.user.role} (view_all=true)`);
    }

    const topics = await SimpleModels.getAllTopics(filters);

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
    const topics = await SimpleModels.getAvailableTopics();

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
    
    // Nếu có tham số view_all=true, cho phép xem tất cả thống kê
    const viewAll = req.query.view_all === 'true';
    
    // If lecturer or teacher, get their own statistics unless view_all=true
    if ((req.user.role === 'lecturer' || req.user.role === 'teacher') && !viewAll) {
      teacherId = req.user.id;
      console.log(`Getting statistics for teacher_id: ${teacherId}, role: ${req.user.role}`);
    } else if (viewAll) {
      console.log(`Showing all statistics for ${req.user.role} (view_all=true)`);
    }

    const stats = await SimpleTopic.getStatistics(teacherId);
    console.log('Statistics result:', stats);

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

// @route   POST /api/topics
// @desc    Create new topic
// @access  Private (Lecturer, Teacher, Admin)
router.post('/', authMiddleware, checkRole('lecturer', 'teacher', 'admin'), async (req, res) => {
  try {
    // If lecturer or teacher, set teacher_id to current user
    if (req.user.role === 'lecturer' || req.user.role === 'teacher') {
      req.body.teacher_id = req.user.id;
    }

    const topicId = await SimpleModels.createTopic(req.body);
    
    // Lấy thông tin đề tài vừa tạo
    const [topics, error] = await SimpleModels.getTopicById(topicId);
    
    // Gửi thông báo cho sinh viên về đề tài mới - bất kể trạng thái
    if (topics && topics.length > 0) {
      const topic = topics[0];
      console.log(`Gửi thông báo đề tài mới: ${topic.title} - Status: ${topic.status}`);
      await notifyNewTopic(topic, req.user.id, req.user.full_name);
    }

    res.status(201).json({
      success: true,
      message: 'Topic created successfully',
      data: { id: topicId }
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
    // Lấy trạng thái trước khi cập nhật
    const [oldTopics, oldError] = await SimpleModels.getTopicById(req.params.id);
    const oldTopic = oldTopics && oldTopics.length > 0 ? oldTopics[0] : null;
    const oldStatus = oldTopic?.status;
    
    const updated = await SimpleModels.updateTopic(req.params.id, req.body);

    if (!updated) {
      return res.status(400).json({ 
        success: false, 
        message: 'No changes made' 
      });
    }
    
    // Lấy thông tin đề tài sau khi cập nhật
    const [updatedTopics, updateError] = await SimpleModels.getTopicById(req.params.id);
    const updatedTopic = updatedTopics && updatedTopics.length > 0 ? updatedTopics[0] : null;
    
    // Kiểm tra nếu có thay đổi trạng thái thì gửi thông báo
    if (updatedTopic) {
      if (oldStatus && updatedTopic.status !== oldStatus) {
        // Gửi thông báo khi trạng thái thay đổi
        await notifyTopicUpdate(updatedTopic, 'status_change');
      } else {
        // Gửi thông báo khi nội dung thay đổi
        await notifyTopicUpdate(updatedTopic, 'update');
      }
    }

    res.json({
      success: true,
      message: 'Topic updated successfully'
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
    const deleted = await SimpleModels.deleteTopic(req.params.id);

    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Topic not found' 
      });
    }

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

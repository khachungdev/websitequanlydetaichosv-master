const express = require('express');
const router = express.Router();
const SimpleNotification = require('../models/SimpleNotification');
const { authMiddleware } = require('../middleware/auth');

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { is_read, type, limit } = req.query;
    
    const filters = {};
    if (is_read !== undefined) filters.is_read = is_read === 'true' ? 1 : 0;
    if (type) filters.type = type;
    if (limit) filters.limit = limit;

    const notifications = await SimpleNotification.getByUserId(req.user.id, filters);

    res.json({
      success: true,
      data: notifications
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   GET /api/notifications/unread-count
// @desc    Get unread notifications count
// @access  Private
router.get('/unread-count', authMiddleware, async (req, res) => {
  try {
    const count = await SimpleNotification.getUnreadCount(req.user.id);

    res.json({
      success: true,
      data: count
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/notifications
// @desc    Create new notification
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  try {
    const notificationId = await SimpleNotification.create({
      ...req.body,
      sender_id: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: { id: notificationId }
    });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/notifications/broadcast
// @desc    Broadcast notification to all users
// @access  Private (Admin)
router.post('/broadcast', authMiddleware, async (req, res) => {
  try {
    const { title, message, type } = req.body;
    const count = await SimpleNotification.broadcastToAll({
      title,
      message,
      type,
      sender_id: req.user.id
    });

    res.status(201).json({
      success: true,
      message: `Notification sent to ${count} users`,
      data: { count }
    });
  } catch (error) {
    console.error('Broadcast notification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/notifications/:id
// @desc    Update notification
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, message, type } = req.body;
    const updated = await SimpleNotification.update(req.params.id, {
      title,
      message,
      type
    });

    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: 'Notification not found' 
      });
    }

    res.json({
      success: true,
      message: 'Notification updated successfully'
    });
  } catch (error) {
    console.error('Update notification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const updated = await SimpleNotification.markAsRead(req.params.id, req.user.id);

    if (!updated) {
      return res.status(404).json({ 
        success: false, 
        message: 'Notification not found' 
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   PUT /api/notifications/mark-all-read
// @desc    Mark all notifications as read
// @access  Private
router.put('/mark-all-read', authMiddleware, async (req, res) => {
  try {
    const count = await SimpleNotification.markAllAsRead(req.user.id);

    res.json({
      success: true,
      message: `Marked ${count} notifications as read`
    });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await SimpleNotification.delete(req.params.id, req.user.id);

    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Notification not found' 
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

// @route   POST /api/notifications/generate-sample
// @desc    Generate sample notifications for testing
// @access  Private
router.post('/generate-sample', authMiddleware, async (req, res) => {
  try {
    const notificationIds = await SimpleNotification.generateSampleNotifications(req.user.id);

    res.json({
      success: true,
      message: 'Sample notifications generated successfully',
      data: { ids: notificationIds }
    });
  } catch (error) {
    console.error('Generate sample notifications error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;

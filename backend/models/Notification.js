const db = require('../config/database');

class Notification {
  // Create new notification
  static async create(notificationData) {
    const { user_id, title, message, type, related_type, related_id } = notificationData;
    
    const [result] = await db.query(
      `INSERT INTO notifications (user_id, title, message, type, related_type, related_id) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, title, message, type || 'info', related_type, related_id]
    );
    
    return result.insertId;
  }

  // Create notifications for multiple users
  static async createBulk(userIds, notificationData) {
    const { title, message, type, related_type, related_id } = notificationData;
    
    const values = userIds.map(userId => [userId, title, message, type || 'info', related_type, related_id]);
    
    const [result] = await db.query(
      `INSERT INTO notifications (user_id, title, message, type, related_type, related_id) 
       VALUES ?`,
      [values]
    );
    
    return result.affectedRows;
  }

  // Get user notifications
  static async findByUser(userId, filters = {}) {
    let query = 'SELECT * FROM notifications WHERE user_id = ?';
    const params = [userId];

    if (filters.is_read !== undefined) {
      query += ' AND is_read = ?';
      params.push(filters.is_read);
    }

    if (filters.type) {
      query += ' AND type = ?';
      params.push(filters.type);
    }

    query += ' ORDER BY created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(parseInt(filters.limit));
    }

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Mark notification as read
  static async markAsRead(id, userId) {
    const [result] = await db.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  // Mark all user notifications as read
  static async markAllAsRead(userId) {
    const [result] = await db.query(
      'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
      [userId]
    );
    return result.affectedRows > 0;
  }

  // Delete notification
  static async delete(id, userId) {
    const [result] = await db.query(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  // Get unread count
  static async getUnreadCount(userId) {
    const [rows] = await db.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
      [userId]
    );
    return rows[0].count;
  }
}

module.exports = Notification;


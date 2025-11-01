const db = require('../config/database');

class SimpleNotification {
  // Get all notifications for a user
  static async getByUserId(userId, filters = {}) {
    try {
      let query = `
        SELECT n.*, u.full_name as sender_name
        FROM notifications n
        LEFT JOIN users u ON n.sender_id = u.id
        WHERE n.recipient_id = ?
      `;
      const params = [userId];

      if (filters.is_read !== undefined) {
        query += ' AND n.is_read = ?';
        params.push(filters.is_read);
      }

      if (filters.type) {
        query += ' AND n.type = ?';
        params.push(filters.type);
      }

      query += ' ORDER BY n.created_at DESC';

      if (filters.limit) {
        query += ' LIMIT ?';
        params.push(parseInt(filters.limit));
      }

      const [rows] = await db.query(query, params);
      return rows;
    } catch (error) {
      console.error('Get notifications error:', error);
      return [];
    }
  }

  // Create new notification
  static async create(notificationData) {
    try {
      const { recipient_id, sender_id, title, message, type, related_id } = notificationData;
      
      const [result] = await db.query(
        `INSERT INTO notifications (recipient_id, sender_id, title, message, type, related_id) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [recipient_id, sender_id || null, title, message, type || 'info', related_id || null]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Create notification error:', error);
      throw error;
    }
  }

  // Update notification
  static async update(id, notificationData) {
    try {
      const { title, message, type } = notificationData;
      const [result] = await db.query(
        'UPDATE notifications SET title = ?, message = ?, type = ? WHERE id = ?',
        [title, message, type, id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Update notification error:', error);
      throw error;
    }
  }

  // Mark notification as read
  static async markAsRead(id, userId) {
    try {
      const [result] = await db.query(
        'UPDATE notifications SET is_read = 1, read_at = NOW() WHERE id = ? AND recipient_id = ?',
        [id, userId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Mark as read error:', error);
      throw error;
    }
  }

  // Mark all notifications as read for user
  static async markAllAsRead(userId) {
    try {
      const [result] = await db.query(
        'UPDATE notifications SET is_read = 1, read_at = NOW() WHERE recipient_id = ? AND is_read = 0',
        [userId]
      );
      return result.affectedRows;
    } catch (error) {
      console.error('Mark all as read error:', error);
      throw error;
    }
  }

  // Get unread count
  static async getUnreadCount(userId) {
    try {
      const [rows] = await db.query(
        'SELECT COUNT(*) as count FROM notifications WHERE recipient_id = ? AND is_read = 0',
        [userId]
      );
      return rows[0].count;
    } catch (error) {
      console.error('Get unread count error:', error);
      return 0;
    }
  }

  // Delete notification
  static async delete(id, userId) {
    try {
      const [result] = await db.query(
        'DELETE FROM notifications WHERE id = ? AND recipient_id = ?',
        [id, userId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Delete notification error:', error);
      throw error;
    }
  }

  // Create system notifications for events
  static async createSystemNotification(type, recipients, data) {
    try {
      const notifications = [];
      
      for (const recipientId of recipients) {
        let title = '';
        let message = '';
        
        switch (type) {
          case 'topic_published':
            title = 'Đề tài mới được xuất bản';
            message = `Đề tài "${data.topicTitle}" đã được xuất bản bởi ${data.teacherName}`;
            break;
          case 'registration_approved':
            title = 'Đăng ký được chấp nhận';
            message = `Đăng ký đề tài "${data.topicTitle}" của bạn đã được chấp nhận`;
            break;
          case 'registration_rejected':
            title = 'Đăng ký bị từ chối';
            message = `Đăng ký đề tài "${data.topicTitle}" của bạn đã bị từ chối. Lý do: ${data.reason || 'Không phù hợp'}`;
            break;
          case 'new_registration':
            title = 'Có đăng ký mới';
            message = `Sinh viên ${data.studentName} đã đăng ký đề tài "${data.topicTitle}"`;
            break;
          case 'deadline_reminder':
            title = 'Nhắc nhở deadline';
            message = `Sắp đến hạn nộp báo cáo cho đề tài "${data.topicTitle}"`;
            break;
          default:
            title = 'Thông báo hệ thống';
            message = data.message || 'Bạn có thông báo mới';
        }

        const notificationId = await this.create({
          recipient_id: recipientId,
          sender_id: data.senderId || null,
          title,
          message,
          type,
          related_id: data.relatedId || null
        });

        notifications.push(notificationId);
      }

      return notifications;
    } catch (error) {
      console.error('Create system notification error:', error);
      throw error;
    }
  }

  // Generate sample notifications for testing
  static async generateSampleNotifications(userId) {
    try {
      const sampleNotifications = [
        {
          recipient_id: userId,
          title: 'Chào mừng đến với hệ thống!',
          message: 'Cảm ơn bạn đã đăng ký tài khoản. Hãy khám phá các tính năng của chúng tôi.',
          type: 'welcome'
        },
        {
          recipient_id: userId,
          title: 'Đề tài mới được xuất bản',
          message: 'Có 3 đề tài mới được xuất bản tuần này. Hãy xem ngay!',
          type: 'topic_published'
        },
        {
          recipient_id: userId,
          title: 'Nhắc nhở deadline',
          message: 'Bạn có 2 báo cáo sắp đến hạn nộp trong tuần tới.',
          type: 'deadline_reminder'
        },
        {
          recipient_id: userId,
          title: 'Cập nhật hệ thống',
          message: 'Hệ thống đã được cập nhật với nhiều tính năng mới. Khám phá ngay!',
          type: 'system_update'
        }
      ];

      const notificationIds = [];
      for (const notification of sampleNotifications) {
        const id = await this.create(notification);
        notificationIds.push(id);
      }

      return notificationIds;
    } catch (error) {
      console.error('Generate sample notifications error:', error);
      throw error;
    }
  }

  // Broadcast notification to all users
  static async broadcastToAll(notificationData) {
    try {
      const { title, message, type, sender_id } = notificationData;
      
      // Get all users
      const [users] = await db.query('SELECT id FROM users WHERE is_active = 1');
      
      let count = 0;
      for (const user of users) {
        await this.create({
          recipient_id: user.id,
          sender_id,
          title,
          message,
          type
        });
        count++;
      }

      return count;
    } catch (error) {
      console.error('Broadcast to all error:', error);
      throw error;
    }
  }
}

module.exports = SimpleNotification;

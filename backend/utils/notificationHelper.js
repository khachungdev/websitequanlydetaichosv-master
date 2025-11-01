const SimpleNotification = require('../models/SimpleNotification');
const db = require('../config/database');

/**
 * Hàm gửi thông báo đề tài mới cho tất cả sinh viên
 * @param {Object} topic - Thông tin đề tài mới
 * @param {Number} teacherId - ID của giảng viên đăng đề tài
 * @param {String} teacherName - Tên của giảng viên đăng đề tài
 */
async function notifyNewTopic(topic, teacherId, teacherName = null) {
  try {
    // Lấy thông tin giảng viên nếu chưa có tên
    if (!teacherName) {
      const [teacherResult] = await db.query('SELECT full_name FROM users WHERE id = ?', [teacherId]);
      if (teacherResult.length > 0) {
        teacherName = teacherResult[0].full_name;
      } else {
        teacherName = 'Giảng viên';
      }
    }

    // Lấy danh sách tất cả sinh viên
    const [students] = await db.query('SELECT id FROM users WHERE role = "student" AND is_active = 1');
    
    if (students.length > 0) {
      const recipients = students.map(student => student.id);
      
      // Tùy chỉnh thông báo dựa trên trạng thái đề tài
      let type = 'topic_published';
      let title = 'Đề tài mới được xuất bản';
      let message = `Đề tài "${topic.title}" đã được xuất bản bởi ${teacherName}`;
      
      if (topic.status === 'closed' || topic.status === 'draft') {
        type = 'topic_created';
        title = 'Đề tài mới đã được tạo';
        message = `Đề tài "${topic.title}" đã được tạo bởi ${teacherName} và sẽ sớm mở đăng ký`;
      }
      
      // Gửi thông báo đến tất cả sinh viên
      for (const recipientId of recipients) {
        await SimpleNotification.create({
          recipient_id: recipientId,
          sender_id: teacherId,
          title,
          message,
          type
        });
      }

      console.log(`Đã gửi thông báo đề tài mới "${topic.title}" đến ${recipients.length} sinh viên`);
    }
  } catch (error) {
    console.error('Lỗi khi gửi thông báo đề tài mới:', error);
  }
}

/**
 * Hàm gửi thông báo cập nhật đề tài
 * @param {Object} topic - Thông tin đề tài đã cập nhật
 * @param {String} updateType - Loại cập nhật (update, status_change, etc.)
 */
async function notifyTopicUpdate(topic, updateType = 'update') {
  try {
    // Lấy sinh viên đã đăng ký đề tài này
    const [registrations] = await db.query(
      `SELECT r.student_id, u.full_name as teacher_name 
       FROM registrations r 
       JOIN users u ON r.student_id = u.id 
       WHERE r.topic_id = ? AND r.status IN ('pending', 'approved')`, 
      [topic.id]
    );
    
    if (registrations.length > 0) {
      const recipients = registrations.map(reg => reg.student_id);
      
      let title, message, type;
      
      switch(updateType) {
        case 'status_change':
          if (topic.status === 'open') {
            title = 'Đề tài đã được mở đăng ký';
            message = `Đề tài "${topic.title}" đã được mở đăng ký.`;
          } else {
            title = 'Đề tài đã đóng đăng ký';
            message = `Đề tài "${topic.title}" đã đóng đăng ký.`;
          }
          type = 'topic_status_change';
          break;
          
        default:
          title = 'Đề tài đã được cập nhật';
          message = `Đề tài "${topic.title}" đã được cập nhật.`;
          type = 'topic_updated';
      }
      
      await SimpleNotification.createSystemNotification(
        type, 
        recipients, 
        {
          topicTitle: topic.title,
          senderId: topic.teacher_id,
          message
        }
      );
      
      console.log(`Đã gửi thông báo cập nhật đề tài "${topic.title}" đến ${recipients.length} sinh viên`);
    }
  } catch (error) {
    console.error('Lỗi khi gửi thông báo cập nhật đề tài:', error);
  }
}

/**
 * Hàm gửi thông báo khi trạng thái đăng ký thay đổi
 */
async function notifyRegistrationStatusChange(registration, status, reason = null) {
  try {
    const [topicResult] = await db.query(
      `SELECT t.title, u.full_name as teacher_name 
       FROM topics t 
       JOIN users u ON t.teacher_id = u.id 
       WHERE t.id = ?`,
      [registration.topic_id]
    );
    
    if (topicResult.length > 0) {
      const topic = topicResult[0];
      let type = '';
      
      if (status === 'approved') {
        type = 'registration_approved';
      } else if (status === 'rejected') {
        type = 'registration_rejected';
      } else {
        return;
      }
      
      await SimpleNotification.createSystemNotification(
        type,
        [registration.student_id],
        {
          topicTitle: topic.title,
          teacherName: topic.teacher_name,
          reason: reason,
          senderId: registration.teacher_id
        }
      );
      
      console.log(`Đã gửi thông báo ${status} đến sinh viên ${registration.student_id}`);
    }
  } catch (error) {
    console.error('Lỗi khi gửi thông báo trạng thái đăng ký:', error);
  }
}

module.exports = {
  notifyNewTopic,
  notifyTopicUpdate,
  notifyRegistrationStatusChange
};

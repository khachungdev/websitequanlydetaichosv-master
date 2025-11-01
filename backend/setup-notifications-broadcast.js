const db = require('./config/database');
const SimpleNotification = require('./models/SimpleNotification');

async function setupNotificationsBroadcast() {
  try {
    console.log('Kiểm tra và cập nhật thông báo...');
    
    // Tìm user admin để gửi thông báo broadcast
    const [admins] = await db.query(
      'SELECT id FROM users WHERE role = "admin" LIMIT 1'
    );
    
    if (admins.length === 0) {
      console.log('Không tìm thấy admin để gửi thông báo.');
      return;
    }

    const adminId = admins[0].id;

    // Gửi thông báo đến tất cả người dùng
    console.log('Gửi thông báo đến tất cả người dùng...');
    const count = await SimpleNotification.broadcastToAll({
      title: 'Hệ thống quản lý đề tài đã sẵn sàng',
      message: 'Chào mừng bạn đến với hệ thống quản lý đề tài. Sinh viên có thể đăng ký đề tài và theo dõi trạng thái đăng ký. Giảng viên có thể quản lý đề tài và duyệt đăng ký.',
      type: 'welcome',
      sender_id: adminId
    });

    console.log(`Đã gửi thông báo đến ${count} người dùng.`);

    // Tìm các đề tài để gửi thông báo chuyên biệt
    const [topics] = await db.query(
      `SELECT t.id, t.title, t.teacher_id, u.full_name as teacher_name 
       FROM topics t 
       JOIN users u ON t.teacher_id = u.id 
       WHERE t.status = 'open' 
       LIMIT 5`
    );

    if (topics.length > 0) {
      // Tìm tất cả sinh viên để gửi thông báo
      const [students] = await db.query(
        'SELECT id FROM users WHERE role = "student"'
      );

      if (students.length > 0) {
        console.log('Gửi thông báo về đề tài mới...');
        
        // Gửi thông báo về đề tài mới đến tất cả sinh viên
        for (const topic of topics) {
          for (const student of students) {
            await SimpleNotification.create({
              recipient_id: student.id,
              sender_id: topic.teacher_id,
              title: 'Đề tài mới được xuất bản',
              message: `Đề tài "${topic.title}" đã được xuất bản bởi ${topic.teacher_name}`,
              type: 'topic_published',
              related_id: topic.id
            });
          }
        }
        
        console.log('Đã gửi thông báo về đề tài mới.');
      }
    }

    console.log('Cập nhật thông báo hoàn tất.');
  } catch (error) {
    console.error('Lỗi khi cập nhật thông báo:', error);
  } finally {
    await db.end();
    process.exit(0);
  }
}

setupNotificationsBroadcast();

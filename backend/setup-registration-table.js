const db = require('./config/database');

// Kiểm tra xem bảng registrations đã tồn tại chưa
async function setupRegistrationTable() {
  try {
    console.log('Checking registration table...');
    
    // Kiểm tra xem bảng registrations có tồn tại không
    const [tables] = await db.query(
      `SELECT TABLE_NAME FROM information_schema.TABLES 
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'registrations'`
    );

    if (tables.length === 0) {
      console.log('Creating registrations table...');
      
      await db.query(`
        CREATE TABLE registrations (
          id INT PRIMARY KEY AUTO_INCREMENT,
          student_id INT NOT NULL,
          topic_id INT NOT NULL,
          status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
          notes TEXT,
          rejection_reason TEXT NULL,
          approval_date TIMESTAMP NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
          UNIQUE KEY unique_student_topic (student_id, topic_id),
          INDEX idx_status (status),
          INDEX idx_student (student_id),
          INDEX idx_topic (topic_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      
      console.log('Registrations table created successfully.');

      // Tạo một số dữ liệu mẫu
      console.log('Inserting sample registrations...');
      
      const [students] = await db.query('SELECT id FROM users WHERE role = "student" LIMIT 5');
      const [topics] = await db.query('SELECT id FROM topics LIMIT 5');
      
      if (students.length > 0 && topics.length > 0) {
        // Tạo registrations với các trạng thái khác nhau
        const registrationData = [
          {
            student_id: students[0].id,
            topic_id: topics[0].id,
            status: 'approved',
            notes: 'Mong muốn được tham gia đề tài này',
            approval_date: new Date()
          },
          {
            student_id: students[1].id,
            topic_id: topics[1].id, 
            status: 'pending',
            notes: 'Em rất thích chủ đề này'
          },
          {
            student_id: students[2].id,
            topic_id: topics[2].id,
            status: 'rejected',
            notes: 'Đăng ký tham gia',
            rejection_reason: 'Không phù hợp với yêu cầu của đề tài'
          },
          {
            student_id: students[3].id,
            topic_id: topics[3].id,
            status: 'pending',
            notes: 'Em có kinh nghiệm trong lĩnh vực này'
          }
        ];
        
        for (const data of registrationData) {
          await db.query(
            `INSERT INTO registrations (student_id, topic_id, status, notes, rejection_reason, approval_date)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [data.student_id, data.topic_id, data.status, data.notes, data.rejection_reason || null, data.approval_date || null]
          );
        }
        
        console.log('Sample registrations created successfully.');
      } else {
        console.log('No students or topics found for sample data.');
      }
    } else {
      console.log('Registrations table already exists.');
    }

    console.log('Registration table setup completed.');
  } catch (error) {
    console.error('Error setting up registration table:', error);
  } finally {
    // Close the connection
    await db.end();
    process.exit(0);
  }
}

setupRegistrationTable();

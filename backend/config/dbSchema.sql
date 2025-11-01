-- Database Schema for Thesis Management System

CREATE DATABASE IF NOT EXISTS thesis_management;
USE thesis_management;

-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'teacher', 'student') NOT NULL,
  student_id VARCHAR(20) UNIQUE,
  lecturer_code VARCHAR(20) UNIQUE,
  phone VARCHAR(20),
  department VARCHAR(100),
  major VARCHAR(100),
  avatar VARCHAR(255),
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Departments table
CREATE TABLE departments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  head_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (head_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Registration periods table
CREATE TABLE registration_periods (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active TINYINT(1) DEFAULT 0,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_active (is_active),
  INDEX idx_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Topics table (renamed for consistency)
CREATE TABLE topics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  requirements TEXT,
  objectives TEXT,
  max_students INT DEFAULT 1,
  current_students INT DEFAULT 0,
  teacher_id INT NOT NULL,
  department_id INT,
  period_id INT,
  company_name VARCHAR(200),
  company_address TEXT,
  company_contact VARCHAR(100),
  status ENUM('open', 'closed', 'completed') DEFAULT 'closed',
  difficulty_level ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
  estimated_duration INT,
  keywords TEXT,
  is_internship TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (period_id) REFERENCES registration_periods(id) ON DELETE SET NULL,
  INDEX idx_teacher (teacher_id),
  INDEX idx_status (status),
  INDEX idx_department (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Registrations table (renamed for consistency)
CREATE TABLE registrations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  topic_id INT NOT NULL,
  period_id INT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approval_date TIMESTAMP NULL,
  rejection_reason TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
  FOREIGN KEY (period_id) REFERENCES registration_periods(id) ON DELETE SET NULL,
  UNIQUE KEY unique_student_period (student_id, period_id),
  INDEX idx_student (student_id),
  INDEX idx_topic (topic_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Progress updates table
CREATE TABLE progress_updates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  registration_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  progress_percentage INT DEFAULT 0,
  submitted_by INT NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_registration (registration_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reports table
CREATE TABLE reports (
  id INT PRIMARY KEY AUTO_INCREMENT,
  registration_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  file_path VARCHAR(255),
  file_name VARCHAR(255),
  file_size INT,
  submitted_by INT NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_registration (registration_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Evaluations table
CREATE TABLE evaluations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  registration_id INT NOT NULL,
  teacher_id INT NOT NULL,
  score DECIMAL(4,2),
  feedback TEXT,
  evaluation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_registration (registration_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notifications table
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  recipient_id INT NOT NULL,
  sender_id INT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  related_id INT NULL,
  is_read TINYINT(1) DEFAULT 0,
  read_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_recipient (recipient_id),
  INDEX idx_read_status (is_read),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- System settings table
CREATE TABLE system_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT,
  setting_type VARCHAR(50),
  description TEXT,
  updated_by INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit logs table
CREATE TABLE audit_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NULL,
  action VARCHAR(100) NOT NULL,
  table_name VARCHAR(100) NOT NULL,
  record_id INT NULL,
  old_values JSON NULL,
  new_values JSON NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_action (action),
  INDEX idx_table (table_name),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Internships table
CREATE TABLE internships (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  company_address VARCHAR(255) DEFAULT NULL,
  supervisor_name VARCHAR(191) DEFAULT NULL,
  position VARCHAR(191) DEFAULT NULL,
  start_date DATE DEFAULT NULL,
  end_date DATE DEFAULT NULL,
  job_description TEXT DEFAULT NULL,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  teacher_id INT DEFAULT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_student (student_id),
  INDEX idx_teacher (teacher_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ==============================================================================
-- SAMPLE DATA INSERTION
-- ==============================================================================

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('admin', 'admin@thesis.com', '$2a$10$G6Usjm28CiM/oknxs2roveoekKkTFC1LDik/IeiGFbJylI6CrgvEO', 'Administrator', 'admin');

-- Insert sample departments
INSERT INTO departments (name, code, description) VALUES
('Công nghệ Thông tin', 'CNTT', 'Khoa Công nghệ Thông tin'),
('Kinh tế', 'KT', 'Khoa Kinh tế'),
('Ngoại ngữ', 'NN', 'Khoa Ngoại ngữ'),
('Cơ khí', 'CK', 'Khoa Cơ khí'),
('Điện tử - Viễn thông', 'DTVT', 'Khoa Điện tử - Viễn thông');

-- Insert sample registration periods
INSERT INTO registration_periods (name, description, start_date, end_date, is_active, created_by) VALUES
('Đợt đăng ký học kỳ I 2024-2025', 'Đợt đăng ký đề tài cho học kỳ I năm học 2024-2025', '2024-08-01', '2024-12-31', 1, 1),
('Đợt đăng ký học kỳ II 2024-2025', 'Đợt đăng ký đề tài cho học kỳ II năm học 2024-2025', '2025-01-01', '2025-05-31', 0, 1);

-- Insert sample teachers
INSERT INTO users (username, email, password_hash, full_name, role, lecturer_code, department, phone) VALUES
('teacher1', 'teacher1@thesis.com', '$2a$10$G6Usjm28CiM/oknxs2roveoekKkTFC1LDik/IeiGFbJylI6CrgvEO', 'TS. Nguyễn Văn A', 'teacher', 'GV001', 'Công nghệ Thông tin', '0901234567'),
('teacher2', 'teacher2@thesis.com', '$2a$10$G6Usjm28CiM/oknxs2roveoekKkTFC1LDik/IeiGFbJylI6CrgvEO', 'PGS.TS. Trần Thị B', 'teacher', 'GV002', 'Công nghệ Thông tin', '0901234568'),
('teacher3', 'teacher3@thesis.com', '$2a$10$G6Usjm28CiM/oknxs2roveoekKkTFC1LDik/IeiGFbJylI6CrgvEO', 'ThS. Lê Văn C', 'teacher', 'GV003', 'Kinh tế', '0901234569');

-- Insert sample students
INSERT INTO users (username, email, password_hash, full_name, role, student_id, department, major, phone) VALUES
('student1', 'student1@thesis.com', '$2a$10$G6Usjm28CiM/oknxs2roveoekKkTFC1LDik/IeiGFbJylI6CrgvEO', 'Nguyễn Minh D', 'student', 'SV001', 'Công nghệ Thông tin', 'Công nghệ phần mềm', '0901234570'),
('student2', 'student2@thesis.com', '$2a$10$G6Usjm28CiM/oknxs2roveoekKkTFC1LDik/IeiGFbJylI6CrgvEO', 'Trần Thị E', 'student', 'SV002', 'Công nghệ Thông tin', 'Hệ thống thông tin', '0901234571'),
('student3', 'student3@thesis.com', '$2a$10$G6Usjm28CiM/oknxs2roveoekKkTFC1LDik/IeiGFbJylI6CrgvEO', 'Lê Văn F', 'student', 'SV003', 'Kinh tế', 'Quản trị kinh doanh', '0901234572');

-- Insert sample topics
INSERT INTO topics (title, description, requirements, objectives, max_students, teacher_id, department_id, status, difficulty_level, estimated_duration, keywords) VALUES
('Xây dựng ứng dụng quản lý thư viện', 'Phát triển hệ thống quản lý thư viện với các chức năng cơ bản như quản lý sách, độc giả, mượn trả sách', 'Kiến thức về HTML, CSS, JavaScript, PHP/Java, MySQL', 'Tạo ra một hệ thống quản lý thư viện hoàn chỉnh', 2, 2, 1, 'open', 'medium', 4, 'web development, library management, database'),
('Nghiên cứu Machine Learning trong dự đoán giá cổ phiếu', 'Ứng dụng các thuật toán Machine Learning để dự đoán xu hướng giá cổ phiếu', 'Python, Pandas, Scikit-learn, kiến thức về Machine Learning', 'Xây dựng mô hình dự đoán chính xác giá cổ phiếu', 1, 2, 1, 'open', 'hard', 6, 'machine learning, stock prediction, python'),
('Thiết kế và triển khai hệ thống IoT cho nhà thông minh', 'Xây dựng hệ thống IoT để điều khiển và giám sát các thiết bị trong nhà', 'Arduino/Raspberry Pi, sensors, wireless communication', 'Tạo ra một hệ thống nhà thông minh hoàn chỉnh', 2, 3, 1, 'open', 'hard', 5, 'IoT, smart home, arduino, sensors'),
('Phân tích hiệu quả marketing online', 'Nghiên cứu và phân tích hiệu quả của các chiến lược marketing online', 'Kiến thức về marketing, phân tích dữ liệu, Excel/SPSS', 'Đưa ra các khuyến nghị cải thiện hiệu quả marketing', 1, 4, 2, 'open', 'medium', 4, 'marketing, online advertising, data analysis'),
('Xây dựng chatbot hỗ trợ khách hàng', 'Phát triển chatbot sử dụng AI để hỗ trợ tự động khách hàng', 'Python, NLP, Machine Learning, API integration', 'Tạo ra chatbot thông minh có thể hiểu và phản hồi khách hàng', 1, 2, 1, 'closed', 'hard', 5, 'chatbot, NLP, AI, customer service'),
('Nghiên cứu blockchain trong quản lý chuỗi cung ứng', 'Ứng dụng công nghệ blockchain để cải thiện tính minh bạch trong chuỗi cung ứng', 'Blockchain, smart contracts, web development', 'Xây dựng prototype hệ thống quản lý chuỗi cung ứng', 2, 3, 1, 'completed', 'hard', 6, 'blockchain, supply chain, smart contracts');

-- Insert sample notifications
INSERT INTO notifications (recipient_id, sender_id, title, message, type) VALUES
(1, NULL, 'Chào mừng đến với hệ thống!', 'Cảm ơn bạn đã sử dụng hệ thống quản lý đề tài. Hãy khám phá các tính năng của chúng tôi.', 'welcome'),
(1, NULL, 'Đề tài mới được xuất bản', 'Có 6 đề tài mới được xuất bản. Hãy xem ngay!', 'topic_published'),
(1, NULL, 'Cập nhật hệ thống', 'Hệ thống đã được cập nhật với nhiều tính năng mới. Khám phá ngay!', 'system_update');

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description) VALUES
('site_name', 'Hệ thống quản lý đề tài sinh viên', 'string', 'Tên hệ thống'),
('max_registrations_per_student', '1', 'number', 'Số đề tài tối đa sinh viên có thể đăng ký'),
('allow_multiple_registrations', 'false', 'boolean', 'Cho phép đăng ký nhiều đề tài'),
('notification_email_enabled', 'true', 'boolean', 'Bật thông báo qua email'),
('auto_approve_registrations', 'false', 'boolean', 'Tự động duyệt đăng ký'),
('registration_deadline_days', '30', 'number', 'Số ngày trước deadline để nhắc nhở');


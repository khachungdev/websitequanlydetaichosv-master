# Hệ thống Quản lý Đề tài Sinh viên

Hệ thống quản lý đăng ký đề tài cho sinh viên với đầy đủ chức năng cho Admin, Giảng viên và Sinh viên.

## 🚀 Tính năng chính

### 👨‍💼 Admin
- Quản lý người dùng (CRUD, phân quyền)
- Quản lý tất cả đề tài
- Thiết lập và quản lý đợt đăng ký
- Xem thống kê tổng quan hệ thống
- Cấu hình hệ thống
- Xuất báo cáo

### 👨‍🏫 Giảng viên
- Tạo và quản lý đề tài
- Duyệt/Từ chối đăng ký của sinh viên
- Theo dõi tiến độ thực hiện
- Đánh giá sinh viên
- Gửi thông báo
- Xem thống kê đề tài và sinh viên

### 👨‍🎓 Sinh viên
- Xem danh sách đề tài có sẵn
- Đăng ký đề tài/công ty thực tập
- Theo dõi trạng thái đăng ký (chờ duyệt, đã duyệt, từ chối)
- Cập nhật tiến độ thực hiện
- Nộp báo cáo
- Nhận thông báo

## 🛠️ Công nghệ sử dụng

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload

### Frontend
- **React.js** - UI library
- **React Router** - Routing
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **React Icons** - Icons

## 📋 Yêu cầu hệ thống

- Node.js >= 14.x
- MySQL >= 5.7
- XAMPP (hoặc MySQL server khác)
- npm hoặc yarn

## 🔧 Cài đặt

### 1. Clone repository

```bash
cd C:\xampp\htdocs
git clone <repository-url> websitequanlydetaichosv
cd websitequanlydetaichosv
```

### 2. Cài đặt Backend

```bash
# Di chuyển vào thư mục backend
cd backend

# Cài đặt dependencies
npm install

# Tạo file .env (đã có sẵn)
# Chỉnh sửa thông tin database nếu cần trong file .env
```

### 3. Thiết lập Database

**Bước 1:** Khởi động XAMPP và MySQL

**Bước 2:** Tạo database và import schema

```bash
# Mở phpMyAdmin hoặc MySQL Workbench
# Tạo database mới tên: thesis_management
# Import file: backend/config/dbSchema.sql
```

Hoặc sử dụng MySQL command line:

```bash
mysql -u root -p
CREATE DATABASE thesis_management;
USE thesis_management;
SOURCE backend/config/dbSchema.sql;
```

### 4. Cài đặt Frontend

```bash
# Mở terminal mới, di chuyển vào thư mục frontend
cd frontend

# Cài đặt dependencies
npm install
```

## 🚀 Chạy ứng dụng

### Chạy Backend

```bash
cd backend
npm run dev
```

Server sẽ chạy tại: `http://localhost:5000`

### Chạy Frontend

```bash
# Mở terminal mới
cd frontend
npm start
```

Ứng dụng sẽ chạy tại: `http://localhost:3000`

## 🔐 Tài khoản mặc định

Sau khi import database, bạn có thể đăng nhập với:

- **Username:** admin
- **Password:** admin123
- **Role:** Admin

> ⚠️ **Lưu ý:** Hãy tạo thêm tài khoản Giảng viên và Sinh viên từ tài khoản Admin để test đầy đủ chức năng.

## 📁 Cấu trúc thư mục

```
websitequanlydetaichosv/
├── backend/
│   ├── config/           # Cấu hình database
│   ├── middleware/       # Authentication, validation, upload
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── uploads/         # Uploaded files
│   ├── .env            # Environment variables
│   ├── package.json    # Backend dependencies
│   └── server.js       # Entry point
│
├── frontend/
│   ├── public/         # Static files
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── context/   # React Context (Auth)
│   │   ├── pages/     # Page components
│   │   │   ├── admin/      # Admin pages
│   │   │   ├── lecturer/   # Lecturer pages
│   │   │   └── student/    # Student pages
│   │   ├── utils/     # API utilities
│   │   ├── App.js     # Main app component
│   │   └── index.js   # Entry point
│   └── package.json   # Frontend dependencies
│
└── README.md          # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký (Admin only)
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Users
- `GET /api/users` - Lấy danh sách users
- `GET /api/users/:id` - Lấy thông tin user
- `PUT /api/users/:id` - Cập nhật user
- `DELETE /api/users/:id` - Xóa user
- `GET /api/users/statistics` - Thống kê users

### Topics
- `GET /api/topics` - Lấy danh sách đề tài
- `GET /api/topics/available` - Lấy đề tài có sẵn (Student)
- `POST /api/topics` - Tạo đề tài (Lecturer)
- `PUT /api/topics/:id` - Cập nhật đề tài
- `DELETE /api/topics/:id` - Xóa đề tài
- `GET /api/topics/statistics` - Thống kê đề tài

### Registrations
- `GET /api/registrations` - Lấy danh sách đăng ký
- `POST /api/registrations` - Tạo đăng ký (Student)
- `PUT /api/registrations/:id/status` - Duyệt/Từ chối (Lecturer)
- `DELETE /api/registrations/:id` - Hủy đăng ký

### Periods
- `GET /api/periods` - Lấy danh sách đợt đăng ký
- `GET /api/periods/active` - Lấy đợt đang hoạt động
- `POST /api/periods` - Tạo đợt đăng ký (Admin)
- `PUT /api/periods/:id` - Cập nhật đợt
- `DELETE /api/periods/:id` - Xóa đợt

### Notifications
- `GET /api/notifications` - Lấy thông báo
- `GET /api/notifications/unread-count` - Đếm thông báo chưa đọc
- `PUT /api/notifications/:id/read` - Đánh dấu đã đọc
- `PUT /api/notifications/read-all` - Đánh dấu tất cả đã đọc

### Progress & Reports
- `GET /api/progress` - Lấy tiến độ
- `POST /api/progress` - Cập nhật tiến độ (Student)
- `POST /api/reports` - Upload báo cáo (Student)
- `GET /api/reports/download/:id` - Download báo cáo

### Evaluations
- `POST /api/evaluations` - Đánh giá (Lecturer)
- `GET /api/evaluations/registration/:id` - Lấy đánh giá

## 🎨 Giao diện

Hệ thống có giao diện hiện đại, responsive với các tính năng:
- Dark/Light sidebar
- Thông báo real-time
- Dashboard với biểu đồ thống kê
- Form validation
- Loading states
- Error handling

## 🐛 Troubleshooting

### Lỗi kết nối database
```bash
# Kiểm tra XAMPP MySQL đang chạy
# Kiểm tra thông tin trong file backend/.env
# Đảm bảo database thesis_management đã được tạo
```

### Lỗi CORS
```bash
# Backend đã cấu hình CORS
# Nếu vẫn lỗi, kiểm tra file backend/server.js
```

### Port đã được sử dụng
```bash
# Backend: Thay đổi PORT trong .env
# Frontend: Thay đổi trong package.json hoặc chọn port khác khi được hỏi
```

## 📝 License

MIT License

## 👥 Tác giả

Hệ thống Quản lý Đề tài Sinh viên

## 📧 Liên hệ

Nếu có vấn đề hoặc câu hỏi, vui lòng tạo issue trên repository.

---

**Happy Coding! 🎓**


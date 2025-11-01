# Backend - Hệ thống Quản lý Đề tài Sinh viên

Backend API được xây dựng với Node.js và Express.

## 🚀 Cài đặt

```bash
npm install
```

## ⚙️ Cấu hình

Tạo file `.env` từ `.env.example`:

```bash
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=thesis_management
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

## 🗄️ Database

Import schema:

```bash
mysql -u root -p < config/dbSchema.sql
```

## 🏃 Chạy server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## 📚 API Documentation

Server chạy tại: `http://localhost:5000`

### Auth Routes
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký
- `GET /api/auth/me` - Lấy thông tin user

### User Routes
- `GET /api/users` - Lấy danh sách users
- `GET /api/users/:id` - Lấy user theo ID
- `PUT /api/users/:id` - Cập nhật user
- `DELETE /api/users/:id` - Xóa user

### Topic Routes
- `GET /api/topics` - Lấy danh sách đề tài
- `POST /api/topics` - Tạo đề tài
- `PUT /api/topics/:id` - Cập nhật đề tài
- `DELETE /api/topics/:id` - Xóa đề tài

Xem chi tiết trong README.md chính.

## 🔒 Authentication

Sử dụng JWT Bearer token:

```
Authorization: Bearer <token>
```

## 📁 Cấu trúc

```
backend/
├── config/          # Database config
├── middleware/      # Auth, validation, upload
├── models/         # Database models
├── routes/         # API routes
├── uploads/        # Uploaded files
├── .env           # Environment variables
└── server.js      # Entry point
```


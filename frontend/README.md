# Frontend - Hệ thống Quản lý Đề tài Sinh viên

Frontend được xây dựng với React.js.

## 🚀 Cài đặt

```bash
npm install
```

## 🏃 Chạy ứng dụng

Development mode:
```bash
npm start
```

Build production:
```bash
npm run build
```

## 🎨 Tính năng

### Components
- **Layout** - Main layout với sidebar và header
- **Card** - Reusable card component
- **Table** - Data table với sorting và pagination
- **Modal** - Modal dialog

### Pages

#### Admin
- Dashboard - Tổng quan hệ thống
- Users - Quản lý người dùng
- Topics - Quản lý đề tài
- Periods - Quản lý đợt đăng ký

#### Lecturer
- Dashboard - Tổng quan giảng viên
- Topics - Quản lý đề tài của tôi
- Registrations - Duyệt đăng ký sinh viên

#### Student
- Dashboard - Tổng quan sinh viên
- Topics - Danh sách đề tài
- Registrations - Đăng ký của tôi

#### Common
- Login - Đăng nhập
- Profile - Hồ sơ cá nhân
- Notifications - Thông báo

## 🔌 API Integration

API URL được cấu hình trong `src/utils/api.js`:

```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
```

## 🎨 Styling

- CSS Modules
- CSS Variables cho theming
- Responsive design

## 📁 Cấu trúc

```
frontend/
├── public/
├── src/
│   ├── components/     # Reusable components
│   ├── context/       # React Context
│   ├── pages/         # Page components
│   ├── utils/         # Utilities
│   ├── App.js
│   └── index.js
└── package.json
```

## 🔐 Authentication

Sử dụng Context API để quản lý auth state:

```javascript
import { useAuth } from './context/AuthContext';

const { user, login, logout, isAuthenticated } = useAuth();
```

## 🌐 Routing

Protected routes theo role:

```javascript
<ProtectedRoute allowedRoles={['admin']}>
  <AdminDashboard />
</ProtectedRoute>
```


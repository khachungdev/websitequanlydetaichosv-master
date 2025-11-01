import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { 
  FaUser, FaEnvelope, FaLock, FaGraduationCap, FaChalkboardTeacher,
  FaPhone, FaIdCard, FaUserTie, FaEye, FaEyeSlash
} from 'react-icons/fa';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    role: 'student',
    student_id: '',
    lecturer_code: '',
    phone: '',
    department: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    if (!formData.username || formData.username.length < 3) {
      toast.error('Tên đăng nhập phải có ít nhất 3 ký tự');
      return false;
    }

    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      toast.error('Email không hợp lệ');
      return false;
    }

    if (!formData.password || formData.password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return false;
    }

    if (!formData.full_name) {
      toast.error('Vui lòng nhập họ và tên');
      return false;
    }

    if (formData.role === 'student' && !formData.student_id) {
      toast.error('Vui lòng nhập mã sinh viên');
      return false;
    }

    if (formData.role === 'lecturer' && !formData.lecturer_code) {
      toast.error('Vui lòng nhập mã giảng viên');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      const submitData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
        role: formData.role,
        phone: formData.phone,
        department: formData.department
      };

      if (formData.role === 'student') {
        submitData.student_id = formData.student_id;
      } else if (formData.role === 'lecturer') {
        submitData.lecturer_code = formData.lecturer_code;
      }

      await authAPI.register(submitData);
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
      
    } catch (error) {
      const message = error.response?.data?.message || 'Có lỗi xảy ra khi đăng ký';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRoleChange = (role) => {
    setFormData({
      ...formData,
      role,
      student_id: '',
      lecturer_code: ''
    });
  };

  return (
    <div className="register-page">
      <div className="register-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>

      <div className="register-container">
        <div className="register-card">
          <div className="register-header">
            <h1>
              <FaGraduationCap className="logo-icon" />
              Đăng ký tài khoản
            </h1>
            <p>Tạo tài khoản để tham gia hệ thống quản lý đề tài</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            {/* Role Selection */}
            <div className="role-selection">
              <label>Bạn là:</label>
              <div className="role-buttons">
                <button
                  type="button"
                  className={`role-btn ${formData.role === 'student' ? 'active' : ''}`}
                  onClick={() => handleRoleChange('student')}
                >
                  <FaGraduationCap />
                  Sinh viên
                </button>
                <button
                  type="button"
                  className={`role-btn ${formData.role === 'lecturer' ? 'active' : ''}`}
                  onClick={() => handleRoleChange('lecturer')}
                >
                  <FaChalkboardTeacher />
                  Giảng viên
                </button>
              </div>
            </div>

            <div className="form-grid">
              {/* Basic Information */}
              <div className="form-group">
                <label>
                  <FaUser />
                  Tên đăng nhập *
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Nhập tên đăng nhập"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <FaEnvelope />
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Nhập địa chỉ email"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <FaUserTie />
                  Họ và tên *
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  placeholder="Nhập họ và tên đầy đủ"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <FaPhone />
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Nhập số điện thoại"
                />
              </div>

              {/* Role-specific fields */}
              {formData.role === 'student' && (
                <div className="form-group">
                  <label>
                    <FaIdCard />
                    Mã sinh viên *
                  </label>
                  <input
                    type="text"
                    name="student_id"
                    value={formData.student_id}
                    onChange={handleInputChange}
                    placeholder="Nhập mã sinh viên"
                    required
                  />
                </div>
              )}

              {formData.role === 'lecturer' && (
                <div className="form-group">
                  <label>
                    <FaIdCard />
                    Mã giảng viên *
                  </label>
                  <input
                    type="text"
                    name="lecturer_code"
                    value={formData.lecturer_code}
                    onChange={handleInputChange}
                    placeholder="Nhập mã giảng viên"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>
                  <FaGraduationCap />
                  Khoa/Bộ môn
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="Nhập khoa/bộ môn"
                />
              </div>

              {/* Password fields */}
              <div className="form-group">
                <label>
                  <FaLock />
                  Mật khẩu *
                </label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                    required
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>
                  <FaLock />
                  Xác nhận mật khẩu *
                </label>
                <div className="password-input">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Nhập lại mật khẩu"
                    required
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              className={`register-btn ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Đang đăng ký...
                </>
              ) : (
                'Đăng ký tài khoản'
              )}
            </button>
          </form>

          <div className="register-footer">
            <p>
              Đã có tài khoản?{' '}
              <Link to="/login" className="login-link">
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../utils/api';
import { toast } from 'react-toastify';
import Layout from '../components/Layout';
import Card from '../components/Card';
import { FaUser, FaEnvelope, FaPhone, FaBuilding, FaGraduationCap } from 'react-icons/fa';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    major: user?.major || ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await userAPI.update(user.id, formData);
      updateUser(response.data.data);
      toast.success('Cập nhật thông tin thành công!');
      setEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { path: user?.role === 'admin' ? '/admin' : user?.role === 'lecturer' ? '/lecturer' : '/student', icon: <FaUser />, label: 'Trang chủ' },
    { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' }
  ];

  return (
    <Layout menuItems={menuItems}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '30px', color: 'var(--text-color)' }}>Hồ sơ cá nhân</h1>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '50%', 
              background: 'var(--primary-color)', 
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
              marginRight: '20px'
            }}>
              <FaUser />
            </div>
            <div>
              <h2 style={{ marginBottom: '5px' }}>{user?.full_name}</h2>
              <p style={{ color: 'var(--text-light)' }}>
                {user?.role === 'admin' ? 'Quản trị viên' : 
                 user?.role === 'lecturer' ? 'Giảng viên' : 'Sinh viên'}
              </p>
              {user?.student_id && <p style={{ color: 'var(--text-light)' }}>MSSV: {user.student_id}</p>}
              {user?.lecturer_code && <p style={{ color: 'var(--text-light)' }}>Mã GV: {user.lecturer_code}</p>}
            </div>
          </div>

          {!editing ? (
            <div>
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                  <FaEnvelope style={{ marginRight: '10px', color: 'var(--text-light)' }} />
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>Email</p>
                    <p style={{ fontWeight: '500' }}>{user?.email}</p>
                  </div>
                </div>

                {user?.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                    <FaPhone style={{ marginRight: '10px', color: 'var(--text-light)' }} />
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>Số điện thoại</p>
                      <p style={{ fontWeight: '500' }}>{user.phone}</p>
                    </div>
                  </div>
                )}

                {user?.department && (
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                    <FaBuilding style={{ marginRight: '10px', color: 'var(--text-light)' }} />
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>Khoa</p>
                      <p style={{ fontWeight: '500' }}>{user.department}</p>
                    </div>
                  </div>
                )}

                {user?.major && (
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                    <FaGraduationCap style={{ marginRight: '10px', color: 'var(--text-light)' }} />
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--text-light)' }}>Chuyên ngành</p>
                      <p style={{ fontWeight: '500' }}>{user.major}</p>
                    </div>
                  </div>
                )}
              </div>

              <button 
                className="btn btn-primary"
                onClick={() => setEditing(true)}
              >
                Chỉnh sửa thông tin
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Họ và tên</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Số điện thoại</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Khoa</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Chuyên ngành</label>
                <input
                  type="text"
                  name="major"
                  value={formData.major}
                  onChange={handleChange}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditing(false);
                    setFormData({
                      full_name: user?.full_name || '',
                      email: user?.email || '',
                      phone: user?.phone || '',
                      department: user?.department || '',
                      major: user?.major || ''
                    });
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default Profile;


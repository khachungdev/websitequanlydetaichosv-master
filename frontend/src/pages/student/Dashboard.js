import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import { registrationAPI } from '../../utils/api';
import { FaBook, FaClipboardList, FaChartLine, FaBell, FaUser } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { path: '/student', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/student/topics', icon: <FaBook />, label: 'Đề tài' },
    { path: '/student/registrations', icon: <FaClipboardList />, label: 'Đăng ký của tôi' },
    { path: '/student/internship', icon: <FaClipboardList />, label: 'Thông tin thực tập' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' },
  ];

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await registrationAPI.getAll({ student_id: user.id });
      setRegistrations(response.data.data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const approvedRegistration = registrations.find(r => r.status === 'approved');
  const pendingCount = registrations.filter(r => r.status === 'pending').length;

  return (
    <Layout menuItems={menuItems}>
      <h1 style={{ marginBottom: '30px', color: 'var(--text-color)' }}>
        Chào mừng, {user?.full_name}
      </h1>

      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <>
          {/* Current Registration Status */}
          {approvedRegistration ? (
            <Card style={{ marginBottom: '30px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <h3 style={{ marginBottom: '15px' }}>Đề tài hiện tại của bạn</h3>
              <h2 style={{ marginBottom: '10px' }}>{approvedRegistration.topic_title}</h2>
              <p style={{ marginBottom: '5px', opacity: 0.9 }}>Giảng viên: {approvedRegistration.lecturer_name}</p>
              <p style={{ opacity: 0.9 }}>Ngày duyệt: {new Date(approvedRegistration.approval_date).toLocaleDateString('vi-VN')}</p>
            </Card>
          ) : pendingCount > 0 ? (
            <Card style={{ marginBottom: '30px', background: '#fef3c7', borderLeft: '4px solid #f59e0b' }}>
              <h3 style={{ marginBottom: '10px', color: '#92400e' }}>Đăng ký đang chờ duyệt</h3>
              <p style={{ color: '#78350f' }}>Bạn có {pendingCount} đăng ký đang chờ giảng viên duyệt.</p>
            </Card>
          ) : (
            <Card style={{ marginBottom: '30px', background: '#dbeafe', borderLeft: '4px solid #2563eb' }}>
              <h3 style={{ marginBottom: '10px', color: '#1e40af' }}>Chưa có đề tài</h3>
              <p style={{ color: '#1e3a8a' }}>Bạn chưa đăng ký đề tài nào. Hãy chọn đề tài phù hợp với bạn!</p>
            </Card>
          )}

          {/* Quick Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <Card className="stat-card">
              <div className="icon" style={{ color: '#2563eb' }}>
                <FaClipboardList />
              </div>
              <div className="value">{registrations.length}</div>
              <div className="label">Tổng đăng ký</div>
            </Card>

            <Card className="stat-card">
              <div className="icon" style={{ color: '#f59e0b' }}>
                <FaClipboardList />
              </div>
              <div className="value">{pendingCount}</div>
              <div className="label">Chờ duyệt</div>
            </Card>

            <Card className="stat-card">
              <div className="icon" style={{ color: '#10b981' }}>
                <FaClipboardList />
              </div>
              <div className="value">{registrations.filter(r => r.status === 'approved').length}</div>
              <div className="label">Đã duyệt</div>
            </Card>

            <Card className="stat-card">
              <div className="icon" style={{ color: '#ef4444' }}>
                <FaClipboardList />
              </div>
              <div className="value">{registrations.filter(r => r.status === 'rejected').length}</div>
              <div className="label">Từ chối</div>
            </Card>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <Link to="/student/topics" style={{ textDecoration: 'none' }}>
              <Card style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <FaBook style={{ fontSize: '32px', color: '#2563eb' }} />
                  <div>
                    <h4 style={{ marginBottom: '5px' }}>Danh sách đề tài</h4>
                    <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Xem và đăng ký đề tài</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/student/registrations" style={{ textDecoration: 'none' }}>
              <Card style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <FaClipboardList style={{ fontSize: '32px', color: '#10b981' }} />
                  <div>
                    <h4 style={{ marginBottom: '5px' }}>Đăng ký của tôi</h4>
                    <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Theo dõi trạng thái đăng ký</p>
                  </div>
                </div>
              </Card>
            </Link>
            <Link to="/student/internship" style={{ textDecoration: 'none' }}>
              <Card style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <FaClipboardList style={{ fontSize: '32px', color: '#f59e0b' }} />
                  <div>
                    <h4 style={{ marginBottom: '5px' }}>Đăng ký thực tập</h4>
                    <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Đăng ký thực tập</p>
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        </>
      )}
    </Layout>
  );
};

export default StudentDashboard;


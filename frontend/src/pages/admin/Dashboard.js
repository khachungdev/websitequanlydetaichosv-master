import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import { userAPI, topicAPI, registrationAPI } from '../../utils/api';
import { FaUsers, FaBook, FaClipboardList, FaChartLine, FaCog, FaBell, FaUsersCog } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: {},
    topics: {},
    registrations: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const [usersRes, topicsRes, registrationsRes] = await Promise.all([
        userAPI.getStatistics(),
        topicAPI.getStatistics(),
        registrationAPI.getStatistics()
      ]);

      setStats({
        users: usersRes.data.data,
        topics: topicsRes.data.data,
        registrations: registrationsRes.data.data
      });
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Tất cả người dùng' },
    { path: '/admin/students', icon: <FaUsers />, label: 'Sinh viên' },
    { path: '/admin/lecturers', icon: <FaUsersCog />, label: 'Giảng viên' },
    { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
    { path: '/admin/periods', icon: <FaClipboardList />, label: 'Đợt đăng ký' },
    { path: '/admin/internships', icon: <FaChartLine />, label: 'Thực tập sinh viên' },
    { path: '/admin/registrations', icon: <FaClipboardList />, label: 'Duyệt đăng ký' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUsersCog />, label: 'Hồ sơ' }
  ];

  return (
    <Layout menuItems={menuItems}>
      <h1 style={{ marginBottom: '30px', color: 'var(--text-color)' }}>Tổng quan hệ thống</h1>

      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <>
          {/* User Statistics */}
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ marginBottom: '15px', fontSize: '18px', color: 'var(--text-color)' }}>Thống kê người dùng</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <Card className="stat-card">
                <div className="icon" style={{ color: '#2563eb' }}>
                  <FaUsers />
                </div>
                <div className="value">{stats.users.total_users || 0}</div>
                <div className="label">Tổng người dùng</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#10b981' }}>
                  <FaUsers />
                </div>
                <div className="value">{stats.users.total_students || 0}</div>
                <div className="label">Sinh viên</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#f59e0b' }}>
                  <FaUsers />
                </div>
                <div className="value">{stats.users.total_lecturers || 0}</div>
                <div className="label">Giảng viên</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#ef4444' }}>
                  <FaUsers />
                </div>
                <div className="value">{stats.users.active_users || 0}</div>
                <div className="label">Đang hoạt động</div>
              </Card>
            </div>
          </div>

          {/* Topic Statistics */}
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ marginBottom: '15px', fontSize: '18px', color: 'var(--text-color)' }}>Thống kê đề tài</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <Card className="stat-card">
                <div className="icon" style={{ color: '#2563eb' }}>
                  <FaBook />
                </div>
                <div className="value">{stats.topics.total_topics || 0}</div>
                <div className="label">Tổng đề tài</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#10b981' }}>
                  <FaBook />
                </div>
                <div className="value">{stats.topics.published_topics || 0}</div>
                <div className="label">Đã công bố</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#f59e0b' }}>
                  <FaBook />
                </div>
                <div className="value">{stats.topics.draft_topics || 0}</div>
                <div className="label">Bản nháp</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#ef4444' }}>
                  <FaBook />
                </div>
                <div className="value">{stats.topics.full_topics || 0}</div>
                <div className="label">Đã đủ sinh viên</div>
              </Card>
            </div>
          </div>

          {/* Registration Statistics */}
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ marginBottom: '15px', fontSize: '18px', color: 'var(--text-color)' }}>Thống kê đăng ký</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <Card className="stat-card">
                <div className="icon" style={{ color: '#2563eb' }}>
                  <FaClipboardList />
                </div>
                <div className="value">{stats.registrations.total_registrations || 0}</div>
                <div className="label">Tổng đăng ký</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#f59e0b' }}>
                  <FaClipboardList />
                </div>
                <div className="value">{stats.registrations.pending_registrations || 0}</div>
                <div className="label">Chờ duyệt</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#10b981' }}>
                  <FaClipboardList />
                </div>
                <div className="value">{stats.registrations.approved_registrations || 0}</div>
                <div className="label">Đã duyệt</div>
              </Card>

              <Card className="stat-card">
                <div className="icon" style={{ color: '#ef4444' }}>
                  <FaClipboardList />
                </div>
                <div className="value">{stats.registrations.rejected_registrations || 0}</div>
                <div className="label">Từ chối</div>
              </Card>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 style={{ marginBottom: '15px', fontSize: '18px', color: 'var(--text-color)' }}>Thao tác nhanh</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              <Link to="/admin/users" style={{ textDecoration: 'none' }}>
                <Card className="action-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaUsers style={{ fontSize: '32px', color: '#2563eb' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Tất cả người dùng</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Thêm, sửa, xóa tài khoản</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/admin/students" style={{ textDecoration: 'none' }}>
                <Card className="action-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaUsers style={{ fontSize: '32px', color: '#3b82f6' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Quản lý sinh viên</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Xem và quản lý sinh viên</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/admin/lecturers" style={{ textDecoration: 'none' }}>
                <Card className="action-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaUsersCog style={{ fontSize: '32px', color: '#6366f1' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Quản lý giảng viên</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Xem và quản lý giảng viên</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/admin/topics" style={{ textDecoration: 'none' }}>
                <Card className="action-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaBook style={{ fontSize: '32px', color: '#10b981' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Quản lý đề tài</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Xem và quản lý đề tài</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/admin/periods" style={{ textDecoration: 'none' }}>
                <Card className="action-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaClipboardList style={{ fontSize: '32px', color: '#f59e0b' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Quản lý đợt đăng ký</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Tạo và cấu hình đợt</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/admin/registrations" style={{ textDecoration: 'none' }}>
                <Card className="action-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaClipboardList style={{ fontSize: '32px', color: '#8b5cf6' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Duyệt đăng ký</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Phê duyệt đăng ký sinh viên</p>
                    </div>
                  </div>
                </Card>
              </Link>
              <Link to="/admin/internships" style={{ textDecoration: 'none' }}>
                <Card style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaClipboardList style={{ fontSize: '32px', color: '#f59e0b' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Đăng ký thực tập</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Duyệt đăng ký của sinh viên</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link to="/profile" style={{ textDecoration: 'none' }}>
                <Card className="action-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <FaCog style={{ fontSize: '32px', color: '#ef4444' }} />
                    <div>
                      <h4 style={{ marginBottom: '5px' }}>Cài đặt hệ thống</h4>
                      <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Cấu hình và thiết lập</p>
                    </div>
                  </div>
                </Card>
              </Link>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
};

export default AdminDashboard;


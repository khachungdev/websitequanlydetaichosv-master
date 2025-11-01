import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import { topicAPI, registrationAPI } from '../../utils/api';
import { FaBook, FaClipboardList, FaChartLine, FaBell, FaUser } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const LecturerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    topics: {},
    registrations: {}
  });
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { path: '/lecturer', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/lecturer/topics', icon: <FaBook />, label: 'Đề tài của tôi' },
    { path: '/lecturer/registrations', icon: <FaClipboardList />, label: 'Đăng ký sinh viên' },
    { path: '/lecturer/internships', icon: <FaClipboardList />, label: 'Thông tin thực tập' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const [topicsRes, registrationsRes] = await Promise.all([
        topicAPI.getStatistics(),
        registrationAPI.getStatistics()
      ]);

      setStats({
        topics: topicsRes.data.data,
        registrations: registrationsRes.data.data
      });
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout menuItems={menuItems}>
      <h1 style={{ marginBottom: '30px', color: 'var(--text-color)' }}>
        Chào mừng, {user?.full_name}
      </h1>

      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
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
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <Link to="/lecturer/topics" style={{ textDecoration: 'none' }}>
              <Card style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <FaBook style={{ fontSize: '32px', color: '#2563eb' }} />
                  <div>
                    <h4 style={{ marginBottom: '5px' }}>Quản lý đề tài</h4>
                    <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Tạo và quản lý đề tài</p>
                  </div>
                </div>
              </Card>
            </Link>

            <Link to="/lecturer/registrations" style={{ textDecoration: 'none' }}>
              <Card style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <FaClipboardList style={{ fontSize: '32px', color: '#10b981' }} />
                  <div>
                    <h4 style={{ marginBottom: '5px' }}>Đăng ký sinh viên</h4>
                    <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>Duyệt đăng ký của sinh viên</p>
                  </div>
                </div>
              </Card>
            </Link>
            <Link to="/lecturer/internships" style={{ textDecoration: 'none' }}>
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
          </div>
        </>
      )}
    </Layout>
  );
};

export default LecturerDashboard;


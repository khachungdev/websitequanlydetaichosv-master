import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../utils/api';
import { FaBell, FaUser, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';
import './Layout.css';

const Layout = ({ children, menuItems }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationAPI.getUnreadCount();
      setUnreadCount(response.data.data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>🎓 Quản lý đề tài</h2>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              className="sidebar-link"
              onClick={() => window.innerWidth <= 768 && setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <button 
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>

          <div className="header-right">
            <Link to="/notifications" className="notification-btn">
              <FaBell />
              {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </Link>

            <div className="user-menu">
              <button 
                className="user-menu-toggle"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <div className="user-info">
                  <span className="user-name">{user?.full_name}</span>
                  <span className="user-role">
                    {user?.role === 'admin' ? 'Quản trị viên' : 
                     user?.role === 'lecturer' ? 'Giảng viên' : 'Sinh viên'}
                  </span>
                </div>
                <FaUser className="user-icon" />
              </button>
              
              {userMenuOpen && (
                <div className="user-dropdown">
                  <Link 
                    to="/profile" 
                    className="user-action-btn"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <FaUser /> Hồ sơ
                  </Link>
                  <button 
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleLogout();
                    }} 
                    className="user-action-btn logout"
                  >
                    <FaSignOutAlt /> Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;


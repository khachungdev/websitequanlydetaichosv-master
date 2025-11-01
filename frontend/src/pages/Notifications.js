import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Table from '../components/Table';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { 
  FaBell, FaCheck, FaTrash, FaCheckDouble, FaSyncAlt, FaPlus,
  FaInfoCircle, FaExclamationTriangle, FaCheckCircle, FaTimes,
  FaGraduationCap, FaChalkboardTeacher, FaCog, FaCalendarAlt,
  FaEye, FaEyeSlash, FaEdit
} from 'react-icons/fa';
import './Notifications.css';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingNotification, setEditingNotification] = useState(null);
  const [viewingNotification, setViewingNotification] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info'
  });

  const [lastUpdate, setLastUpdate] = useState(new Date());
  const REFRESH_INTERVAL = 30000;

  const menuItems = getMenuItems(user?.role);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();

    const interval = setInterval(() => {
      fetchNotifications(true);
      fetchUnreadCount();
      setLastUpdate(new Date());
    }, REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [notifications, filter, typeFilter]);

  const fetchNotifications = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const response = await api.get('/notifications');
      setNotifications(response.data.data || []);
    } catch (error) {
      if (!silent) toast.error('Không thể tải thông báo');
      console.error('Fetch notifications error:', error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/notifications/unread-count');
      const count = response.data.data?.count || response.data.data || 0;
      setUnreadCount(count);
    } catch (error) {
      console.error('Fetch unread count error:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...notifications];

    if (filter === 'unread') {
      filtered = filtered.filter(n => !n.is_read);
    } else if (filter === 'read') {
      filtered = filtered.filter(n => n.is_read);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(n => n.type === typeFilter);
    }

    setFilteredNotifications(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
    await fetchUnreadCount();
    setLastUpdate(new Date());
    toast.success('Đã cập nhật thông báo');
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      fetchNotifications(true);
      fetchUnreadCount();
      toast.success('Đã đánh dấu đã đọc');
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      fetchNotifications();
      fetchUnreadCount();
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleDelete = async (notificationId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thông báo này?')) return;

    try {
      await api.delete(`/notifications/${notificationId}`);
      fetchNotifications();
      fetchUnreadCount();
      toast.success('Đã xóa thông báo');
    } catch (error) {
      toast.error('Có lỗi xảy ra khi xóa');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNotification) {
        await api.put(`/notifications/${editingNotification.id}`, formData);
        toast.success('Cập nhật thông báo thành công!');
      } else {
        // Admin broadcast to all users
        await api.post('/notifications/broadcast', {
          ...formData
        });
        toast.success('Đã gửi thông báo đến tất cả người dùng!');
      }
      
      fetchNotifications();
      resetModal();
    } catch (error) {
      toast.error('Có lỗi xảy ra: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setEditingNotification(null);
    setFormData({
      title: '',
      message: '',
      type: 'info'
    });
  };

  const handleEdit = (notification) => {
    setEditingNotification(notification);
    setFormData({
      title: notification.title || '',
      message: notification.message || '',
      type: notification.type || 'info'
    });
    setShowModal(true);
  };

  const viewNotificationDetails = (notification) => {
    setViewingNotification(notification);
    setShowDetailModal(true);
  };

  const getTypeIcon = (type) => {
    const icons = {
      info: <FaInfoCircle className="type-icon info" />,
      warning: <FaExclamationTriangle className="type-icon warning" />,
      success: <FaCheckCircle className="type-icon success" />,
      error: <FaTimes className="type-icon error" />,
      welcome: <FaGraduationCap className="type-icon welcome" />,
      topic_published: <FaChalkboardTeacher className="type-icon topic" />,
      deadline_reminder: <FaCalendarAlt className="type-icon deadline" />,
      system_update: <FaCog className="type-icon system" />
    };
    return icons[type] || icons.info;
  };

  const getTypeBadge = (type) => {
    const labels = {
      info: 'Thông tin',
      warning: 'Cảnh báo',
      success: 'Thành công',
      error: 'Lỗi',
      welcome: 'Chào mừng',
      topic_published: 'Đề tài mới',
      deadline_reminder: 'Nhắc nhở',
      system_update: 'Cập nhật'
    };
    return <span className={`type-badge ${type}`}>{labels[type] || type}</span>;
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const columns = [
    {
      key: 'status',
      title: '',
      render: (notification) => (
        <div className="notification-status">
          {notification.is_read ? (
            <FaEyeSlash className="read-icon" title="Đã đọc" />
          ) : (
            <FaEye className="unread-icon" title="Chưa đọc" />
          )}
        </div>
      )
    },
    {
      key: 'title',
      title: 'Thông báo',
      render: (notification) => (
        <div className="notification-content">
          <div className="notification-header-row">
            {getTypeIcon(notification.type)}
            <strong>{notification.title}</strong>
            {!notification.is_read && <span className="new-badge">Mới</span>}
          </div>
          <div className="notification-message">
            {notification.message?.slice(0, 100)}
            {notification.message?.length > 100 ? '...' : ''}
          </div>
          <div className="notification-meta">
            {getTypeBadge(notification.type)}
            <span className="notification-time">
              {formatDateTime(notification.created_at)}
            </span>
          </div>
        </div>
      )
    },
    {
      key: 'sender',
      title: 'Người gửi',
      render: (notification) => (
        <div className="sender-info">
          {notification.sender_name || 'Hệ thống'}
        </div>
      )
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (notification) => (
        <div className="actions">
          <button
            onClick={() => viewNotificationDetails(notification)}
            className="btn btn-sm btn-outline-info"
            title="Xem chi tiết"
          >
            <FaEye />
          </button>
          {user?.role === 'admin' && (
            <button
              onClick={() => handleEdit(notification)}
              className="btn btn-sm btn-outline-primary"
              title="Chỉnh sửa"
            >
              <FaEdit />
            </button>
          )}
          {!notification.is_read && (
            <button
              onClick={() => handleMarkAsRead(notification.id)}
              className="btn btn-sm btn-outline-success"
              title="Đánh dấu đã đọc"
            >
              <FaCheck />
            </button>
          )}
          <button
            onClick={() => handleDelete(notification.id)}
            className="btn btn-sm btn-outline-danger"
            title="Xóa"
          >
            <FaTrash />
          </button>
        </div>
      )
    }
  ];

  return (
    <Layout menuItems={menuItems}>
      <div className="notifications-page">
        <div className="page-header">
          <div className="header-left">
            <h1><FaBell /> Thông báo</h1>
            <span className="unread-badge">{unreadCount} chưa đọc</span>
          </div>
          <div className="header-actions">
            <button
              onClick={handleRefresh}
              className={`btn btn-icon ${refreshing ? 'spinning' : ''}`}
              title="Làm mới"
            >
              <FaSyncAlt />
            </button>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="btn btn-outline-success"
              >
                <FaCheckDouble /> Đánh dấu tất cả đã đọc
              </button>
            )}
            {user?.role === 'admin' && (
              <button onClick={() => setShowModal(true)} className="btn btn-primary">
                <FaPlus /> Thêm thông báo
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <Card>
          <div className="filters">
            <div className="filter-group">
              <label>Trạng thái:</label>
              <div className="filter-buttons">
                <button
                  className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  Tất cả
                </button>
                <button
                  className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
                  onClick={() => setFilter('unread')}
                >
                  Chưa đọc ({notifications.filter(n => !n.is_read).length})
                </button>
                <button
                  className={`filter-btn ${filter === 'read' ? 'active' : ''}`}
                  onClick={() => setFilter('read')}
                >
                  Đã đọc ({notifications.filter(n => n.is_read).length})
                </button>
              </div>
            </div>

            <div className="filter-group">
              <label>Loại:</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">Tất cả loại</option>
                <option value="info">Thông tin</option>
                <option value="warning">Cảnh báo</option>
                <option value="success">Thành công</option>
                <option value="welcome">Chào mừng</option>
                <option value="topic_published">Đề tài mới</option>
                <option value="deadline_reminder">Nhắc nhở</option>
                <option value="system_update">Cập nhật hệ thống</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Notifications Table */}
        <Card>
          <Table
            columns={columns}
            data={filteredNotifications}
            loading={loading}
            emptyMessage="Không có thông báo nào"
          />
        </Card>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={resetModal}
          title={editingNotification ? 'Chỉnh sửa thông báo' : 'Thêm thông báo mới'}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                  placeholder="Nhập tiêu đề thông báo"
                />
              </div>

              <div className="form-group full-width">
                <label>Nội dung *</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows="4"
                  required
                  placeholder="Nhập nội dung thông báo"
                />
              </div>

              <div className="form-group full-width">
                <label>Loại thông báo</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                >
                  <option value="info">Thông tin</option>
                  <option value="warning">Cảnh báo</option>
                  <option value="success">Thành công</option>
                  <option value="error">Lỗi</option>
                  <option value="welcome">Chào mừng</option>
                  <option value="topic_published">Đề tài mới</option>
                  <option value="deadline_reminder">Nhắc nhở</option>
                  <option value="system_update">Cập nhật hệ thống</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" onClick={resetModal} className="btn btn-secondary">
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                {editingNotification ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết thông báo"
        >
          {viewingNotification && (
            <div className="notification-details">
              <div className="detail-header">
                {getTypeIcon(viewingNotification.type)}
                <div>
                  <h3>{viewingNotification.title}</h3>
                  {getTypeBadge(viewingNotification.type)}
                </div>
              </div>

              <div className="detail-content">
                <div className="detail-section">
                  <h4>Nội dung</h4>
                  <p>{viewingNotification.message}</p>
                </div>

                <div className="detail-meta">
                  <div className="meta-item">
                    <strong>Người gửi:</strong>
                    <span>{viewingNotification.sender_name || 'Hệ thống'}</span>
                  </div>
                  <div className="meta-item">
                    <strong>Thời gian:</strong>
                    <span>{formatDateTime(viewingNotification.created_at)}</span>
                  </div>
                  <div className="meta-item">
                    <strong>Trạng thái:</strong>
                    <span className={viewingNotification.is_read ? 'status-read' : 'status-unread'}>
                      {viewingNotification.is_read ? 'Đã đọc' : 'Chưa đọc'}
                    </span>
                  </div>
                  {viewingNotification.read_at && (
                    <div className="meta-item">
                      <strong>Đọc lúc:</strong>
                      <span>{formatDateTime(viewingNotification.read_at)}</span>
                    </div>
                  )}
                </div>
              </div>

              {!viewingNotification.is_read && (
                <div className="detail-actions">
                  <button
                    onClick={() => {
                      handleMarkAsRead(viewingNotification.id);
                      setShowDetailModal(false);
                    }}
                    className="btn btn-success"
                  >
                    <FaCheck /> Đánh dấu đã đọc
                  </button>
                </div>
              )}
            </div>
          )}
        </Modal>

        <div className="last-update">
          Cập nhật lần cuối: {lastUpdate.toLocaleTimeString('vi-VN')}
        </div>
      </div>
    </Layout>
  );
};

function getMenuItems(role) {
  const baseItems = [
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' }
  ];

  if (role === 'admin') {
    return [
      { path: '/admin', icon: <FaCog />, label: 'Tổng quan' },
      ...baseItems
    ];
  } else if (role === 'lecturer') {
    return [
      { path: '/lecturer', icon: <FaChalkboardTeacher />, label: 'Tổng quan' },
      ...baseItems
    ];
  } else {
    return [
      { path: '/student', icon: <FaGraduationCap />, label: 'Tổng quan' },
      ...baseItems
    ];
  }
}

export default Notifications;
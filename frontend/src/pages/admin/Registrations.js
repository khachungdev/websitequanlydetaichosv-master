import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { 
  FaClipboardList, FaCheck, FaTimes, FaEye, FaUsers, FaBook, 
  FaBell, FaCog, FaChartLine, FaCalendarAlt
} from 'react-icons/fa';

const AdminRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [viewingRegistration, setViewingRegistration] = useState(null);
  const [filter, setFilter] = useState('all');

  const menuItems = [
    { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Quản lý người dùng' },
    { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
    { path: '/admin/periods', icon: <FaCalendarAlt />, label: 'Đợt đăng ký' },
    { path: '/admin/registrations', icon: <FaClipboardList />, label: 'Duyệt đăng ký' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaCog />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/registrations');
      setRegistrations(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách đăng ký');
      console.error('Fetch registrations error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (registrationId) => {
    if (!window.confirm('Bạn có chắc chắn muốn duyệt đăng ký này?')) return;
    
    try {
      await api.put(`/registrations/${registrationId}/approve`);
      toast.success('Đã duyệt đăng ký!');
      fetchRegistrations();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi duyệt đăng ký');
      console.error('Approve error:', error);
    }
  };

  const handleReject = async (registrationId) => {
    const reason = prompt('Nhập lý do từ chối:');
    if (!reason) return;
    
    try {
      await api.put(`/registrations/${registrationId}/reject`, { reason });
      toast.success('Đã từ chối đăng ký!');
      fetchRegistrations();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi từ chối đăng ký');
      console.error('Reject error:', error);
    }
  };

  const viewDetails = (registration) => {
    setViewingRegistration(registration);
    setShowDetailModal(true);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: 'Chờ duyệt', class: 'warning' },
      approved: { label: 'Đã duyệt', class: 'success' },
      rejected: { label: 'Từ chối', class: 'danger' }
    };
    const statusInfo = statusMap[status] || statusMap.pending;
    
    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.label}</span>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const filteredRegistrations = registrations.filter(reg => {
    if (filter === 'all') return true;
    return reg.status === filter;
  });

  const columns = [
    {
      key: 'student',
      title: 'Sinh viên',
      render: (reg) => (
        <div>
          <strong>{reg.student_name}</strong>
          <br />
          <small className="text-muted">{reg.student_code}</small>
        </div>
      )
    },
    {
      key: 'topic',
      title: 'Đề tài',
      render: (reg) => (
        <div>
          <strong>{reg.topic_title}</strong>
          <br />
          <small className="text-muted">GV: {reg.lecturer_name}</small>
        </div>
      )
    },
    {
      key: 'registration_date',
      title: 'Ngày đăng ký',
      render: (reg) => formatDate(reg.registration_date)
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (reg) => getStatusBadge(reg.status)
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (reg) => (
        <div className="actions">
          <button
            onClick={() => viewDetails(reg)}
            className="btn btn-sm btn-outline-info"
            title="Xem chi tiết"
          >
            <FaEye />
          </button>
          {reg.status === 'pending' && (
            <>
              <button
                onClick={() => handleApprove(reg.id)}
                className="btn btn-sm btn-outline-success"
                title="Duyệt"
              >
                <FaCheck />
              </button>
              <button
                onClick={() => handleReject(reg.id)}
                className="btn btn-sm btn-outline-danger"
                title="Từ chối"
              >
                <FaTimes />
              </button>
            </>
          )}
        </div>
      )
    }
  ];

  const stats = {
    total: registrations.length,
    pending: registrations.filter(r => r.status === 'pending').length,
    approved: registrations.filter(r => r.status === 'approved').length,
    rejected: registrations.filter(r => r.status === 'rejected').length
  };

  return (
    <Layout menuItems={menuItems}>
      <div className="admin-registrations">
        <div className="page-header">
          <h1><FaClipboardList /> Duyệt đăng ký</h1>
        </div>

        {/* Statistics */}
        <div className="stats-grid">
          <Card className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Tổng đăng ký</div>
          </Card>
          <Card className="stat-card warning">
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Chờ duyệt</div>
          </Card>
          <Card className="stat-card success">
            <div className="stat-value">{stats.approved}</div>
            <div className="stat-label">Đã duyệt</div>
          </Card>
          <Card className="stat-card danger">
            <div className="stat-value">{stats.rejected}</div>
            <div className="stat-label">Đã từ chối</div>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <div className="filters">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Tất cả ({stats.total})
            </button>
            <button
              className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              Chờ duyệt ({stats.pending})
            </button>
            <button
              className={`filter-btn ${filter === 'approved' ? 'active' : ''}`}
              onClick={() => setFilter('approved')}
            >
              Đã duyệt ({stats.approved})
            </button>
            <button
              className={`filter-btn ${filter === 'rejected' ? 'active' : ''}`}
              onClick={() => setFilter('rejected')}
            >
              Từ chối ({stats.rejected})
            </button>
          </div>
        </Card>

        {/* Registrations Table */}
        <Card>
          <Table
            columns={columns}
            data={filteredRegistrations}
            loading={loading}
            emptyMessage="Không có đăng ký nào"
          />
        </Card>

        {/* Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết đăng ký"
        >
          {viewingRegistration && (
            <div className="registration-details">
              <div className="detail-section">
                <h4>Thông tin sinh viên</h4>
                <div className="detail-item">
                  <label>Họ tên:</label>
                  <span>{viewingRegistration.student_name}</span>
                </div>
                <div className="detail-item">
                  <label>Mã SV:</label>
                  <span>{viewingRegistration.student_code}</span>
                </div>
                <div className="detail-item">
                  <label>Email:</label>
                  <span>{viewingRegistration.student_email}</span>
                </div>
              </div>

              <div className="detail-section">
                <h4>Thông tin đề tài</h4>
                <div className="detail-item">
                  <label>Tên đề tài:</label>
                  <span>{viewingRegistration.topic_title}</span>
                </div>
                <div className="detail-item">
                  <label>Giảng viên:</label>
                  <span>{viewingRegistration.lecturer_name}</span>
                </div>
              </div>

              <div className="detail-section">
                <h4>Thông tin đăng ký</h4>
                <div className="detail-item">
                  <label>Ngày đăng ký:</label>
                  <span>{formatDate(viewingRegistration.registration_date)}</span>
                </div>
                <div className="detail-item">
                  <label>Trạng thái:</label>
                  <span>{getStatusBadge(viewingRegistration.status)}</span>
                </div>
                {viewingRegistration.approval_date && (
                  <div className="detail-item">
                    <label>Ngày duyệt:</label>
                    <span>{formatDate(viewingRegistration.approval_date)}</span>
                  </div>
                )}
                {viewingRegistration.rejection_reason && (
                  <div className="detail-item">
                    <label>Lý do từ chối:</label>
                    <span>{viewingRegistration.rejection_reason}</span>
                  </div>
                )}
                {viewingRegistration.notes && (
                  <div className="detail-item">
                    <label>Ghi chú:</label>
                    <span>{viewingRegistration.notes}</span>
                  </div>
                )}
              </div>

              {viewingRegistration.status === 'pending' && (
                <div className="detail-actions">
                  <button
                    onClick={() => {
                      handleApprove(viewingRegistration.id);
                      setShowDetailModal(false);
                    }}
                    className="btn btn-success"
                  >
                    <FaCheck /> Duyệt đăng ký
                  </button>
                  <button
                    onClick={() => {
                      handleReject(viewingRegistration.id);
                      setShowDetailModal(false);
                    }}
                    className="btn btn-danger"
                  >
                    <FaTimes /> Từ chối
                  </button>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>

      <style>{`
        .admin-registrations {
          padding: 20px;
        }

        .page-header h1 {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 30px;
          color: var(--primary-color);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          text-align: center;
          padding: 30px 20px;
        }

        .stat-value {
          font-size: 48px;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 10px;
        }

        .stat-label {
          font-size: 14px;
          color: var(--text-muted);
          font-weight: 500;
        }

        .stat-card.warning .stat-value { color: var(--warning-color); }
        .stat-card.success .stat-value { color: var(--success-color); }
        .stat-card.danger .stat-value { color: var(--danger-color); }

        .filters {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          padding: 20px;
        }

        .filter-btn {
          padding: 10px 20px;
          border: 2px solid var(--border-color);
          background: white;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .filter-btn:hover {
          background: var(--bg-light);
        }

        .filter-btn.active {
          background: var(--primary-color);
          color: white;
          border-color: var(--primary-color);
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
        }

        .status-badge.success { background: #d4edda; color: #155724; }
        .status-badge.warning { background: #fff3cd; color: #856404; }
        .status-badge.danger { background: #f8d7da; color: #721c24; }

        .actions {
          display: flex;
          gap: 5px;
        }

        .registration-details {
          padding: 20px 0;
        }

        .detail-section {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 20px;
        }

        .detail-section h4 {
          margin: 0 0 15px 0;
          color: var(--primary-color);
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 15px;
          padding: 10px 0;
          border-bottom: 1px solid #e9ecef;
        }

        .detail-item:last-child {
          border-bottom: none;
          margin-bottom: 0;
        }

        .detail-item label {
          font-weight: 600;
          color: var(--text-color);
        }

        .detail-item span {
          color: var(--text-light);
        }

        .detail-actions {
          display: flex;
          gap: 15px;
          justify-content: center;
          padding-top: 20px;
          border-top: 1px solid var(--border-color);
        }

        .text-muted {
          color: #6c757d;
          font-size: 13px;
        }
      `}</style>
    </Layout>
  );
};

export default AdminRegistrations;

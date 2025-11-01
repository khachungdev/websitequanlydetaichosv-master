import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { 
  FaPlus, FaEdit, FaTrash, FaUsers, FaChartLine, FaBook, FaClipboardList, 
  FaBell, FaUsersCog, FaCalendarAlt, FaPlay, FaStop, FaEye
} from 'react-icons/fa';

const AdminPeriods = () => {
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState(null);
  const [viewingPeriod, setViewingPeriod] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    is_active: false
  });

  const menuItems = [
    { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Quản lý người dùng' },
    { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
    { path: '/admin/periods', icon: <FaClipboardList />, label: 'Đợt đăng ký' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUsersCog />, label: 'Cài đặt' }
  ];

  useEffect(() => {
    fetchPeriods();
  }, []);

  const fetchPeriods = async () => {
    try {
      const response = await api.get('/periods');
      setPeriods(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách đợt đăng ký');
      console.error('Fetch periods error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPeriod) {
        await api.put(`/periods/${editingPeriod.id}`, formData);
        toast.success('Cập nhật đợt đăng ký thành công!');
      } else {
        const response = await api.post('/periods', formData);
        toast.success('Thêm đợt đăng ký thành công!');
        
        // Add new period to list immediately
        if (response.data.data) {
          setPeriods(prev => [...prev, response.data.data]);
        }
      }
      
      // Refresh the list from server
      await fetchPeriods();
      resetModal();
    } catch (error) {
      toast.error('Có lỗi xảy ra: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setEditingPeriod(null);
    setFormData({
      name: '',
      description: '',
      start_date: '',
      end_date: '',
      is_active: false
    });
  };

  const handleEdit = (period) => {
    setEditingPeriod(period);
    setFormData({
      name: period.name || '',
      description: period.description || '',
      start_date: period.start_date ? period.start_date.split('T')[0] : '',
      end_date: period.end_date ? period.end_date.split('T')[0] : '',
      is_active: period.is_active || false
    });
    setShowModal(true);
  };

  const handleDelete = async (periodId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đợt đăng ký này?')) return;
    
    try {
      await api.delete(`/periods/${periodId}`);
      toast.success('Xóa đợt đăng ký thành công!');
      fetchPeriods();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi xóa đợt đăng ký');
    }
  };

  const viewPeriodDetails = (period) => {
    setViewingPeriod(period);
    setShowDetailModal(true);
  };

  const togglePeriodStatus = async (periodId, currentStatus) => {
    try {
      await api.put(`/periods/${periodId}`, { is_active: !currentStatus });
      toast.success(`${!currentStatus ? 'Kích hoạt' : 'Vô hiệu hóa'} đợt đăng ký thành công!`);
      fetchPeriods();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  };

  const getStatusBadge = (isActive) => {
    return (
      <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
        {isActive ? (
          <>
            <FaPlay /> Đang diễn ra
          </>
        ) : (
          <>
            <FaStop /> Đã kết thúc
          </>
        )}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const isDateInRange = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    return now >= start && now <= end;
  };

  const columns = [
    {
      key: 'name',
      title: 'Tên đợt đăng ký',
      render: (period) => (
        <div className="period-info">
          <strong>{period.name}</strong>
          <br />
          <small className="text-muted">
            {period.description?.slice(0, 60)}
            {period.description?.length > 60 ? '...' : ''}
          </small>
        </div>
      )
    },
    {
      key: 'duration',
      title: 'Thời gian',
      render: (period) => (
        <div className="period-duration">
          <div>
            <strong>Bắt đầu:</strong> {formatDate(period.start_date)}
          </div>
          <div>
            <strong>Kết thúc:</strong> {formatDate(period.end_date)}
          </div>
          {period.start_date && period.end_date && (
            <small className={`duration-status ${isDateInRange(period.start_date, period.end_date) ? 'active' : 'inactive'}`}>
              {isDateInRange(period.start_date, period.end_date) ? 'Đang trong thời gian' : 'Ngoài thời gian'}
            </small>
          )}
        </div>
      )
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (period) => getStatusBadge(period.is_active)
    },
    {
      key: 'created_by',
      title: 'Người tạo',
      render: (period) => (
        <div>
          {period.created_by_name || 'Hệ thống'}
          <br />
          <small className="text-muted">
            {formatDate(period.created_at)}
          </small>
        </div>
      )
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (period) => (
        <div className="actions">
          <button
            onClick={() => viewPeriodDetails(period)}
            className="btn btn-sm btn-outline-info"
            title="Xem chi tiết"
          >
            <FaEye />
          </button>
          <button
            onClick={() => handleEdit(period)}
            className="btn btn-sm btn-outline-primary"
            title="Chỉnh sửa"
          >
            <FaEdit />
          </button>
          <button
            onClick={() => togglePeriodStatus(period.id, period.is_active)}
            className={`btn btn-sm ${period.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
            title={period.is_active ? 'Vô hiệu hóa' : 'Kích hoạt'}
          >
            {period.is_active ? <FaStop /> : <FaPlay />}
          </button>
          <button
            onClick={() => handleDelete(period.id)}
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
      <div className="admin-periods">
        <div className="page-header">
          <h1><FaClipboardList /> Quản lý đợt đăng ký</h1>
          <div className="page-actions">
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <FaPlus /> Thêm đợt đăng ký
            </button>
          </div>
        </div>

        {/* Periods Table */}
        <Card>
          <Table
            columns={columns}
            data={periods}
            loading={loading}
            emptyMessage="Không có đợt đăng ký nào"
          />
        </Card>

        {/* Add/Edit Period Modal */}
        <Modal
          isOpen={showModal}
          onClose={resetModal}
          title={editingPeriod ? 'Chỉnh sửa đợt đăng ký' : 'Thêm đợt đăng ký mới'}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Tên đợt đăng ký *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  placeholder="Nhập tên đợt đăng ký"
                />
              </div>

              <div className="form-group full-width">
                <label>Mô tả</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="3"
                  placeholder="Mô tả về đợt đăng ký"
                />
              </div>

              <div className="form-group">
                <label>Ngày bắt đầu *</label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Ngày kết thúc *</label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  />
                  Kích hoạt ngay
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" onClick={resetModal} className="btn btn-secondary">
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                {editingPeriod ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Period Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết đợt đăng ký"
        >
          {viewingPeriod && (
            <div className="period-details">
              <div className="detail-header">
                <h3>{viewingPeriod.name}</h3>
                <div className="detail-badges">
                  {getStatusBadge(viewingPeriod.is_active)}
                </div>
              </div>
              
              <div className="detail-grid">
                <div className="detail-section">
                  <h4>Thông tin cơ bản</h4>
                  <div className="detail-item">
                    <label>Tên đợt đăng ký:</label>
                    <span>{viewingPeriod.name}</span>
                  </div>
                  <div className="detail-item">
                    <label>Ngày bắt đầu:</label>
                    <span>{formatDate(viewingPeriod.start_date)}</span>
                  </div>
                  <div className="detail-item">
                    <label>Ngày kết thúc:</label>
                    <span>{formatDate(viewingPeriod.end_date)}</span>
                  </div>
                  <div className="detail-item">
                    <label>Người tạo:</label>
                    <span>{viewingPeriod.created_by_name || 'Hệ thống'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Ngày tạo:</label>
                    <span>{formatDate(viewingPeriod.created_at)}</span>
                  </div>
                </div>

                {viewingPeriod.description && (
                  <div className="detail-section full-width">
                    <h4>Mô tả</h4>
                    <p>{viewingPeriod.description}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>
      </div>

      <style>{`
        .admin-periods {
          padding: 20px;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .page-header h1 {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0;
          color: var(--primary-color);
        }

        .page-actions {
          display: flex;
          gap: 10px;
        }

        .period-info strong {
          color: var(--text-color);
        }

        .period-duration {
          font-size: 0.9rem;
        }

        .duration-status {
          font-weight: 500;
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 0.8rem;
        }

        .duration-status.active {
          background: #d4edda;
          color: #155724;
        }

        .duration-status.inactive {
          background: #f8d7da;
          color: #721c24;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .status-badge.active {
          background: #d4edda;
          color: #155724;
        }

        .status-badge.inactive {
          background: #f8d7da;
          color: #721c24;
        }

        .actions {
          display: flex;
          gap: 5px;
        }

        .actions .btn {
          padding: 6px 10px;
          border-radius: 6px;
          font-size: 12px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        .form-group label {
          margin-bottom: 8px;
          font-weight: 500;
          color: var(--text-color);
        }

        .checkbox-label {
          flex-direction: row;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .form-group input,
        .form-group textarea {
          padding: 12px;
          border: 2px solid var(--border-color);
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.3s ease;
          font-family: inherit;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(52, 144, 220, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          min-height: 80px;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 15px;
          padding-top: 20px;
          border-top: 1px solid var(--border-color);
        }

        .period-details {
          padding: 20px 0;
        }

        .detail-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border-color);
        }

        .detail-header h3 {
          margin: 0;
          color: var(--primary-color);
          flex: 1;
        }

        .detail-badges {
          display: flex;
          gap: 10px;
          flex-shrink: 0;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 30px;
        }

        .detail-section {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
        }

        .detail-section.full-width {
          grid-column: 1 / -1;
        }

        .detail-section h4 {
          margin: 0 0 15px 0;
          color: var(--primary-color);
          font-size: 18px;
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
          flex: 0 0 40%;
        }

        .detail-item span {
          color: var(--text-light);
          flex: 1;
          text-align: right;
        }

        .detail-section p {
          margin: 0;
          line-height: 1.6;
          color: var(--text-light);
        }

        .text-muted {
          color: #6c757d;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            gap: 15px;
            align-items: stretch;
          }

          .page-actions {
            justify-content: center;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .detail-header {
            flex-direction: column;
            gap: 15px;
          }

          .detail-badges {
            align-self: flex-start;
          }

          .detail-item {
            flex-direction: column;
            gap: 5px;
          }

          .detail-item span {
            text-align: left;
          }
        }
      `}</style>
    </Layout>
  );
};

export default AdminPeriods;
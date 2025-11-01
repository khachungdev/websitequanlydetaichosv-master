import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import { topicAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import {
  FaBook, FaPlus, FaEdit, FaTrash, FaEye, FaToggleOn, FaToggleOff,
  FaChartLine, FaClipboardList, FaBell, FaCog, FaUsers
} from 'react-icons/fa';

const LecturerTopics = () => {
  const { user } = useAuth();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [viewingTopic, setViewingTopic] = useState(null);
  const [viewAll, setViewAll] = useState(false); // Thêm state để theo dõi xem có hiển thị tất cả đề tài không
  const [statistics, setStatistics] = useState({
    total: 0,
    published: 0,
    draft: 0,
    full: 0
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    objectives: '',
    max_students: 1,
    difficulty_level: 'medium',
    estimated_duration: '',
    keywords: '',
    status: 'closed'
  });

  const menuItems = [
    { path: '/lecturer', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/lecturer/topics', icon: <FaBook />, label: 'Đề tài của tôi' },
    { path: '/lecturer/registrations', icon: <FaClipboardList />, label: 'Đăng ký sinh viên' },
    { path: '/lecturer/internships', icon: <FaClipboardList />, label: 'Thông tin thực tập' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUsers />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchTopics();
    fetchStatistics();
  }, [viewAll]); // Thêm viewAll vào dependencies để fetch lại khi thay đổi

  const fetchTopics = async () => {
    try {
      setLoading(true);
      // Nếu viewAll=true, gửi tham số view_all=true để lấy tất cả đề tài
      const params = viewAll ? { view_all: 'true' } : { teacher_id: user.id };

      console.log('Fetching topics with params:', params);
      console.log('Current user:', user);

      const response = await topicAPI.getAll(params);
      console.log('Topics response:', response.data);

      setTopics(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách đề tài');
      console.error('Fetch topics error:', error);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      console.log('Fetching statistics for user:', user);

      // Thêm tham số view_all nếu cần xem tất cả thống kê
      const params = viewAll ? { view_all: 'true' } : {};
      const response = await topicAPI.getStatistics(params);

      console.log('Statistics response:', response.data);
      setStatistics(response.data.data || {});
    } catch (error) {
      console.error('Fetch statistics error:', error);
      console.error('Error details:', error.response?.data);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        teacher_id: user.id,
        estimated_duration: formData.estimated_duration ? parseInt(formData.estimated_duration) : null
      };

      if (editingTopic) {
        await topicAPI.update(editingTopic.id, dataToSend);
        toast.success('Cập nhật đề tài thành công!');
      } else {
        await topicAPI.create(dataToSend);
        toast.success('Thêm đề tài thành công!');
      }

      fetchTopics();
      fetchStatistics();
      resetModal();
    } catch (error) {
      toast.error('Có lỗi xảy ra: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setEditingTopic(null);
    setFormData({
      title: '',
      description: '',
      requirements: '',
      objectives: '',
      max_students: 1,
      difficulty_level: 'medium',
      estimated_duration: '',
      keywords: '',
      status: 'closed'
    });
  };

  const handleEdit = (topic) => {
    setEditingTopic(topic);
    setFormData({
      title: topic.title || '',
      description: topic.description || '',
      requirements: topic.requirements || '',
      objectives: topic.objectives || '',
      max_students: topic.max_students || 1,
      difficulty_level: topic.difficulty_level || 'medium',
      estimated_duration: topic.estimated_duration || '',
      keywords: topic.keywords || '',
      status: topic.status || 'draft'
    });
    setShowModal(true);
  };

  const handleDelete = async (topicId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đề tài này?')) return;

    try {
      await topicAPI.delete(topicId);
      toast.success('Xóa đề tài thành công!');
      fetchTopics();
      fetchStatistics();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi xóa đề tài');
    }
  };

  const viewTopicDetails = (topic) => {
    setViewingTopic(topic);
    setShowDetailModal(true);
  };

  const toggleTopicStatus = async (topicId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'open' ? 'closed' : 'open';
      await topicAPI.update(topicId, { status: newStatus });
      toast.success(`${newStatus === 'open' ? 'Xuất bản' : 'Ẩn'} đề tài thành công!`);
      fetchTopics();
      fetchStatistics();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      open: { label: 'Đã xuất bản', class: 'success' },
      closed: { label: 'Bản nháp', class: 'warning' },
      completed: { label: 'Đã đủ', class: 'info' }
    };
    const statusInfo = statusMap[status] || statusMap.closed;

    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.label}</span>;
  };

  const getDifficultyBadge = (level) => {
    const levelMap = {
      easy: { label: 'Dễ', class: 'success' },
      medium: { label: 'Trung bình', class: 'info' },
      hard: { label: 'Khó', class: 'danger' }
    };
    const levelInfo = levelMap[level] || levelMap.medium;

    return <span className={`difficulty-badge ${levelInfo.class}`}>{levelInfo.label}</span>;
  };

  const columns = [
    {
      key: 'title',
      title: 'Đề tài',
      render: (topic) => (
        <div className="topic-info">
          <strong>{topic.title}</strong>
          <br />
          <small className="text-muted">
            {topic.description?.slice(0, 80)}
            {topic.description?.length > 80 ? '...' : ''}
          </small>
        </div>
      )
    },
    {
      key: 'students',
      title: 'Sinh viên',
      render: (topic) => (
        <span className="student-count">
          {topic.current_students || 0}/{topic.max_students}
        </span>
      )
    },
    {
      key: 'difficulty',
      title: 'Độ khó',
      render: (topic) => getDifficultyBadge(topic.difficulty_level)
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (topic) => getStatusBadge(topic.status)
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (topic) => (
        <div className="actions">
          <button
            onClick={() => viewTopicDetails(topic)}
            className="btn btn-sm btn-outline-info"
            title="Xem chi tiết"
          >
            <FaEye />
          </button>
          <button
            onClick={() => handleEdit(topic)}
            className="btn btn-sm btn-outline-primary"
            title="Chỉnh sửa"
          >
            <FaEdit />
          </button>
          <button
            onClick={() => toggleTopicStatus(topic.id, topic.status)}
            className={`btn btn-sm ${topic.status === 'open' ? 'btn-outline-warning' : 'btn-outline-success'}`}
            title={topic.status === 'open' ? 'Ẩn đề tài' : 'Xuất bản'}
          >
            {topic.status === 'open' ? <FaToggleOff /> : <FaToggleOn />}
          </button>
          <button
            onClick={() => handleDelete(topic.id)}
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
      <div className="lecturer-topics">
        <div className="page-header">
          <h1><FaBook /> Quản lý đề tài</h1>
          <div className="page-actions">
            <button
              onClick={() => setViewAll(!viewAll)}
              className={`btn ${viewAll ? 'btn-success' : 'btn-secondary'}`}
              style={{ marginRight: '10px' }}
            >
              {viewAll ? 'Đang xem tất cả đề tài' : 'Chỉ xem đề tài của tôi'}
            </button>
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <FaPlus /> Thêm đề tài mới
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <Card className="stat-card">
            <div className="stat-content">
              <div className="stat-value">{statistics.total || 0}</div>
              <div className="stat-label">Tổng đề tài</div>
            </div>
          </Card>
          <Card className="stat-card success">
            <div className="stat-content">
              <div className="stat-value">{statistics.published || 0}</div>
              <div className="stat-label">Đã xuất bản</div>
            </div>
          </Card>
          <Card className="stat-card warning">
            <div className="stat-content">
              <div className="stat-value">{statistics.draft || 0}</div>
              <div className="stat-label">Bản nháp</div>
            </div>
          </Card>
          <Card className="stat-card info">
            <div className="stat-content">
              <div className="stat-value">{statistics.full || 0}</div>
              <div className="stat-label">Đã đủ sinh viên</div>
            </div>
          </Card>
        </div>

        {/* Topics Table */}
        <Card>
          <Table
            columns={columns}
            data={topics}
            loading={loading}
            emptyMessage="Chưa có đề tài nào"
          />
        </Card>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={resetModal}
          title={editingTopic ? 'Chỉnh sửa đề tài' : 'Thêm đề tài mới'}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Tên đề tài *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Nhập tên đề tài"
                />
              </div>

              <div className="form-group full-width">
                <label>Mô tả *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  required
                  placeholder="Mô tả chi tiết về đề tài"
                />
              </div>

              <div className="form-group full-width">
                <label>Yêu cầu</label>
                <textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  rows="2"
                  placeholder="Yêu cầu đối với sinh viên"
                />
              </div>

              <div className="form-group full-width">
                <label>Mục tiêu</label>
                <textarea
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  rows="2"
                  placeholder="Mục tiêu cần đạt được"
                />
              </div>

              <div className="form-group">
                <label>Số sinh viên tối đa *</label>
                <input
                  type="number"
                  value={formData.max_students}
                  onChange={(e) => setFormData({ ...formData, max_students: e.target.value ? parseInt(e.target.value) : 1 })}
                  required
                  min="1"
                  max="10"
                />
              </div>

              <div className="form-group">
                <label>Độ khó</label>
                <select
                  value={formData.difficulty_level}
                  onChange={(e) => setFormData({ ...formData, difficulty_level: e.target.value })}
                >
                  <option value="easy">Dễ</option>
                  <option value="medium">Trung bình</option>
                  <option value="hard">Khó</option>
                </select>
              </div>

              <div className="form-group">
                <label>Thời gian dự kiến (tháng)</label>
                <input
                  type="number"
                  value={formData.estimated_duration}
                  onChange={(e) => setFormData({ ...formData, estimated_duration: e.target.value })}
                  min="1"
                  max="12"
                  placeholder="VD: 4"
                />
              </div>

              <div className="form-group">
                <label>Trạng thái</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="closed">Bản nháp</option>
                  <option value="open">Xuất bản</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Từ khóa</label>
                <input
                  type="text"
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="VD: web, mobile, AI (phân cách bằng dấu phẩy)"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" onClick={resetModal} className="btn btn-secondary">
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                {editingTopic ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết đề tài"
        >
          {viewingTopic && (
            <div className="topic-details">
              <div className="detail-header">
                <h3>{viewingTopic.title}</h3>
                <div className="detail-badges">
                  {getStatusBadge(viewingTopic.status)}
                  {getDifficultyBadge(viewingTopic.difficulty_level)}
                </div>
              </div>

              <div className="detail-grid">
                <div className="detail-section">
                  <h4>Thông tin cơ bản</h4>
                  <div className="detail-item">
                    <label>Số sinh viên:</label>
                    <span>{viewingTopic.current_students || 0}/{viewingTopic.max_students}</span>
                  </div>
                  <div className="detail-item">
                    <label>Thời gian dự kiến:</label>
                    <span>{viewingTopic.estimated_duration ? `${viewingTopic.estimated_duration} tháng` : 'Chưa xác định'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Từ khóa:</label>
                    <span>{viewingTopic.keywords || 'Không có'}</span>
                  </div>
                </div>

                {viewingTopic.description && (
                  <div className="detail-section full-width">
                    <h4>Mô tả</h4>
                    <p>{viewingTopic.description}</p>
                  </div>
                )}

                {viewingTopic.requirements && (
                  <div className="detail-section full-width">
                    <h4>Yêu cầu</h4>
                    <p>{viewingTopic.requirements}</p>
                  </div>
                )}

                {viewingTopic.objectives && (
                  <div className="detail-section full-width">
                    <h4>Mục tiêu</h4>
                    <p>{viewingTopic.objectives}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>
      </div>

      <style>{`
        .lecturer-topics {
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

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          text-align: center;
        }

        .stat-value {
          font-size: 36px;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 8px;
        }

        .stat-label {
          font-size: 14px;
          color: var(--text-muted);
          font-weight: 500;
        }

        .stat-card.success .stat-value { color: var(--success-color); }
        .stat-card.warning .stat-value { color: var(--warning-color); }
        .stat-card.info .stat-value { color: var(--info-color); }

        .topic-info strong {
          color: var(--text-color);
        }

        .student-count {
          font-weight: 600;
          color: var(--primary-color);
        }

        .status-badge, .difficulty-badge {
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
        }

        .status-badge.success, .difficulty-badge.success { 
          background: #d4edda; 
          color: #155724; 
        }
        .status-badge.warning, .difficulty-badge.warning { 
          background: #fff3cd; 
          color: #856404; 
        }
        .status-badge.info, .difficulty-badge.info { 
          background: #d1ecf1; 
          color: #0c5460; 
        }
        .status-badge.danger, .difficulty-badge.danger { 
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

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        .topic-details {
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
        }

        .detail-item span {
          color: var(--text-light);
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
      `}</style>
    </Layout>
  );
};

export default LecturerTopics;
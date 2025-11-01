import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import {
  FaPlus, FaEdit, FaTrash, FaUsers, FaChartLine, FaBook, FaClipboardList,
  FaBell, FaUsersCog, FaSearch, FaFilter, FaEye, FaCheck, FaTimes,
  FaDownload, FaGraduationCap, FaChalkboardTeacher, FaFileAlt
} from 'react-icons/fa';

const AdminTopics = () => {
  const [topics, setTopics] = useState([]);
  const [filteredTopics, setFilteredTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [viewingTopic, setViewingTopic] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    teacher_id: '',
    sortBy: 'created_at',
    sortOrder: 'desc'
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    objectives: '',
    max_students: 1,
    teacher_id: '',
    status: 'draft',
    difficulty_level: 'medium',
    estimated_duration: '',
    keywords: ''
  });

  const [stats, setStats] = useState({
    total_topics: 0,
    published_topics: 0,
    draft_topics: 0,
    full_topics: 0,
    total_registered_students: 0
  });

  const [teachers, setTeachers] = useState([]);

  const menuItems = [
    { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Quản lý người dùng' },
    { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
    { path: '/admin/periods', icon: <FaClipboardList />, label: 'Đợt đăng ký' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUsersCog />, label: 'Cài đặt' }
  ];

  useEffect(() => {
    fetchTopics();
    fetchStats();
    fetchTeachers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [topics, filters]);

  const fetchTopics = async () => {
    try {
      const response = await api.get('/topics');
      setTopics(response.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách đề tài');
      console.error('Fetch topics error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/topics/statistics');
      setStats(response.data.data || stats);
    } catch (error) {
      console.error('Failed to fetch topic statistics:', error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/users?role=lecturer');
      setTeachers(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...topics];

    // Search filter
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(topic =>
        topic.title.toLowerCase().includes(search) ||
        topic.description.toLowerCase().includes(search) ||
        (topic.keywords && topic.keywords.toLowerCase().includes(search)) ||
        (topic.lecturer_name && topic.lecturer_name.toLowerCase().includes(search))
      );
    }

    // Status filter
    if (filters.status) {
      filtered = filtered.filter(topic => topic.status === filters.status);
    }

    // Teacher filter
    if (filters.teacher_id) {
      filtered = filtered.filter(topic => topic.teacher_id === parseInt(filters.teacher_id));
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue = a[filters.sortBy];
      let bValue = b[filters.sortBy];

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (filters.sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1;
      }
      return aValue > bValue ? 1 : -1;
    });

    setFilteredTopics(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Map status from frontend to backend
      const dataToSend = {
        ...formData,
        status: formData.status === 'published' ? 'open' : 'closed',
        estimated_duration: formData.estimated_duration ? parseInt(formData.estimated_duration) : null
      };

      if (editingTopic) {
        await api.put(`/topics/${editingTopic.id}`, dataToSend);
        toast.success('Cập nhật đề tài thành công!');
      } else {
        await api.post('/topics', dataToSend);
        toast.success('Thêm đề tài thành công!');
      }

      fetchTopics();
      fetchStats();
      resetModal();
    } catch (error) {
      console.error('Submit error:', error);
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
      teacher_id: '',
      status: 'draft',
      difficulty_level: 'medium',
      estimated_duration: '',
      keywords: ''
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
      teacher_id: topic.teacher_id || '',
      status: topic.status || 'draft',
      difficulty_level: topic.difficulty_level || 'medium',
      estimated_duration: topic.estimated_duration || '',
      keywords: topic.keywords || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (topicId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đề tài này?')) return;

    try {
      await api.delete(`/topics/${topicId}`);
      toast.success('Xóa đề tài thành công!');
      fetchTopics();
      fetchStats();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi xóa đề tài');
    }
  };

  const viewTopicDetails = (topic) => {
    setViewingTopic(topic);
    setShowDetailModal(true);
  };

  const exportTopics = () => {
    const csvData = filteredTopics.map(topic => ({
      'Tiêu đề': topic.title,
      'Mô tả': topic.description,
      'Yêu cầu': topic.requirements || '',
      'Mục tiêu': topic.objectives || '',
      'Số lượng SV tối đa': topic.max_students,
      'Đã đăng ký': topic.current_students || 0,
      'Giảng viên': topic.lecturer_name || '',
      'Trạng thái': topic.status === 'published' ? 'Đã xuất bản' :
        topic.status === 'draft' ? 'Bản nháp' : 'Đã đủ',
      'Độ khó': topic.difficulty_level || '',
      'Thời gian dự kiến': topic.estimated_duration ? `${topic.estimated_duration} tháng` : '',
      'Từ khóa': topic.keywords || '',
      'Ngày tạo': new Date(topic.created_at).toLocaleDateString('vi-VN')
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `topics_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Xuất danh sách đề tài thành công!');
  };

  const toggleTopicStatus = async (topicId, currentStatus) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';

    try {
      await api.put(`/topics/${topicId}`, { status: newStatus });
      toast.success(`${newStatus === 'published' ? 'Xuất bản' : 'Ẩn'} đề tài thành công!`);
      fetchTopics();
      fetchStats();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      published: { class: 'published', text: 'Đã xuất bản', icon: <FaCheck /> },
      draft: { class: 'draft', text: 'Bản nháp', icon: <FaFileAlt /> },
      full: { class: 'full', text: 'Đã đủ', icon: <FaTimes /> }
    };

    const config = statusConfig[status] || statusConfig.draft;

    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
  };

  const getDifficultyBadge = (level) => {
    const difficultyConfig = {
      easy: { class: 'easy', text: 'Dễ' },
      medium: { class: 'medium', text: 'Trung bình' },
      hard: { class: 'hard', text: 'Khó' }
    };

    const config = difficultyConfig[level] || difficultyConfig.medium;

    return <span className={`difficulty-badge ${config.class}`}>{config.text}</span>;
  };

  const columns = [
    {
      key: 'title',
      title: 'Tiêu đề đề tài',
      render: (topic) => (
        <div className="topic-info">
          <strong>{topic.title}</strong>
          <br />
          <small className="text-muted">
            {topic.keywords && (
              <>Từ khóa: {topic.keywords.slice(0, 50)}
                {topic.keywords.length > 50 ? '...' : ''}</>
            )}
          </small>
        </div>
      )
    },
    {
      key: 'lecturer_name',
      title: 'Giảng viên',
      render: (topic) => (
        <div>
          <FaChalkboardTeacher /> {topic.lecturer_name || 'Chưa phân công'}
        </div>
      )
    },
    {
      key: 'students',
      title: 'Sinh viên',
      render: (topic) => (
        <div className="student-count">
          <FaGraduationCap /> {topic.current_students || 0}/{topic.max_students}
          <br />
          <small className={topic.current_students >= topic.max_students ? 'full' : 'available'}>
            {topic.current_students >= topic.max_students ? 'Đã đủ' : 'Còn chỗ'}
          </small>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (topic) => getStatusBadge(topic.status)
    },
    {
      key: 'difficulty_level',
      title: 'Độ khó',
      render: (topic) => getDifficultyBadge(topic.difficulty_level)
    },
    {
      key: 'created_at',
      title: 'Ngày tạo',
      render: (topic) => new Date(topic.created_at).toLocaleDateString('vi-VN')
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
            className={`btn btn-sm ${topic.status === 'published' ? 'btn-outline-warning' : 'btn-outline-success'}`}
            title={topic.status === 'published' ? 'Ẩn đề tài' : 'Xuất bản'}
          >
            {topic.status === 'published' ? <FaTimes /> : <FaCheck />}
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
      <div className="admin-topics">
        <div className="page-header">
          <h1><FaBook /> Quản lý đề tài</h1>
          <div className="page-actions">
            <button onClick={exportTopics} className="btn btn-success">
              <FaDownload /> Xuất danh sách
            </button>
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <FaPlus /> Thêm đề tài
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <Card title="Tổng đề tài" value={stats.total_topics} className="stat-card total" />
          <Card title="Đã xuất bản" value={stats.published_topics} className="stat-card published" />
          <Card title="Bản nháp" value={stats.draft_topics} className="stat-card draft" />
          <Card title="Đã đủ sinh viên" value={stats.full_topics} className="stat-card full" />
          <Card title="Tổng đăng ký" value={stats.total_registered_students} className="stat-card registered" />
        </div>

        {/* Filters */}
        <Card className="filters-card">
          <div className="filters">
            <div className="filter-group">
              <FaSearch />
              <input
                type="text"
                placeholder="Tìm kiếm đề tài, từ khóa, giảng viên..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>

            <div className="filter-group">
              <FaFilter />
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="published">Đã xuất bản</option>
                <option value="draft">Bản nháp</option>
                <option value="full">Đã đủ</option>
              </select>
            </div>

            <div className="filter-group">
              <select
                value={filters.teacher_id}
                onChange={(e) => setFilters({ ...filters, teacher_id: e.target.value })}
              >
                <option value="">Tất cả giảng viên</option>
                {teachers.map(teacher => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              >
                <option value="created_at">Ngày tạo</option>
                <option value="title">Tiêu đề</option>
                <option value="max_students">Số lượng SV</option>
                <option value="current_students">Đã đăng ký</option>
              </select>
            </div>

            <div className="filter-group">
              <select
                value={filters.sortOrder}
                onChange={(e) => setFilters({ ...filters, sortOrder: e.target.value })}
              >
                <option value="desc">Giảm dần</option>
                <option value="asc">Tăng dần</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Topics Table */}
        <Card>
          <Table
            columns={columns}
            data={filteredTopics}
            loading={loading}
            emptyMessage="Không có đề tài nào"
          />
        </Card>

        {/* Add/Edit Topic Modal */}
        <Modal
          isOpen={showModal}
          onClose={resetModal}
          title={editingTopic ? 'Chỉnh sửa đề tài' : 'Thêm đề tài mới'}
          size="large"
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Tiêu đề đề tài *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Nhập tiêu đề đề tài"
                />
              </div>

              <div className="form-group full-width">
                <label>Mô tả *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows="4"
                  placeholder="Mô tả chi tiết về đề tài"
                />
              </div>

              <div className="form-group full-width">
                <label>Yêu cầu</label>
                <textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  rows="3"
                  placeholder="Yêu cầu đối với sinh viên"
                />
              </div>

              <div className="form-group full-width">
                <label>Mục tiêu</label>
                <textarea
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  rows="3"
                  placeholder="Mục tiêu của đề tài"
                />
              </div>

              <div className="form-group">
                <label>Giảng viên hướng dẫn *</label>
                <select
                  value={formData.teacher_id}
                  onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}
                  required
                >
                  <option value="">Chọn giảng viên</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Số lượng sinh viên tối đa *</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.max_students}
                  onChange={(e) => setFormData({ ...formData, max_students: e.target.value ? parseInt(e.target.value) : 1 })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Trạng thái</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="draft">Bản nháp</option>
                  <option value="published">Xuất bản</option>
                </select>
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
                  min="1"
                  max="12"
                  value={formData.estimated_duration}
                  onChange={(e) => setFormData({ ...formData, estimated_duration: e.target.value })}
                  placeholder="Số tháng (VD: 6)"
                />
              </div>

              <div className="form-group full-width">
                <label>Từ khóa</label>
                <input
                  type="text"
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="Các từ khóa phân cách bằng dấu phẩy"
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

        {/* Topic Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết đề tài"
          size="large"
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
                    <label>Giảng viên hướng dẫn:</label>
                    <span>{viewingTopic.lecturer_name || 'Chưa phân công'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Số lượng sinh viên:</label>
                    <span>{viewingTopic.current_students || 0}/{viewingTopic.max_students}</span>
                  </div>
                  <div className="detail-item">
                    <label>Thời gian dự kiến:</label>
                    <span>{viewingTopic.estimated_duration ? `${viewingTopic.estimated_duration} tháng` : 'Chưa xác định'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Ngày tạo:</label>
                    <span>{new Date(viewingTopic.created_at).toLocaleString('vi-VN')}</span>
                  </div>
                </div>

                <div className="detail-section full-width">
                  <h4>Mô tả</h4>
                  <p>{viewingTopic.description}</p>
                </div>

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

                {viewingTopic.keywords && (
                  <div className="detail-section full-width">
                    <h4>Từ khóa</h4>
                    <div className="keywords">
                      {viewingTopic.keywords.split(',').map((keyword, index) => (
                        <span key={index} className="keyword-tag">
                          {keyword.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>
      </div>

      <style>{`
        .admin-topics {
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

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          text-align: center;
          color: white;
          border: none;
        }

        .stat-card.total {
          background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
        }

        .stat-card.published {
          background: linear-gradient(135deg, #28a745, #20c997);
        }

        .stat-card.draft {
          background: linear-gradient(135deg, #ffc107, #fd7e14);
        }

        .stat-card.full {
          background: linear-gradient(135deg, #dc3545, #e83e8c);
        }

        .stat-card.registered {
          background: linear-gradient(135deg, #17a2b8, #6f42c1);
        }

        .filters-card {
          margin-bottom: 20px;
        }

        .filters {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
          align-items: center;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .filter-group input,
        .filter-group select {
          padding: 8px 12px;
          border: 2px solid var(--border-color);
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .filter-group input:focus,
        .filter-group select:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(52, 144, 220, 0.1);
        }

        .topic-info strong {
          color: var(--text-color);
        }

        .student-count .full {
          color: #dc3545;
          font-weight: 500;
        }

        .student-count .available {
          color: #28a745;
          font-weight: 500;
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

        .status-badge.published {
          background: #d4edda;
          color: #155724;
        }

        .status-badge.draft {
          background: #fff3cd;
          color: #856404;
        }

        .status-badge.full {
          background: #f8d7da;
          color: #721c24;
        }

        .difficulty-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 500;
          text-transform: uppercase;
        }

        .difficulty-badge.easy {
          background: #d4edda;
          color: #155724;
        }

        .difficulty-badge.medium {
          background: #fff3cd;
          color: #856404;
        }

        .difficulty-badge.hard {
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

        .form-group input,
        .form-group select,
        .form-group textarea {
          padding: 12px;
          border: 2px solid var(--border-color);
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.3s ease;
          font-family: inherit;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(52, 144, 220, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          min-height: 100px;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 15px;
          padding-top: 20px;
          border-top: 1px solid var(--border-color);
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

        .keywords {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .keyword-tag {
          background: var(--primary-color);
          color: white;
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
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

          .filters {
            flex-direction: column;
            align-items: stretch;
          }

          .filter-group {
            flex-direction: column;
            align-items: stretch;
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

export default AdminTopics;
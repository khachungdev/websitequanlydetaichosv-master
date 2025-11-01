import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import { userAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { 
  FaPlus, FaEdit, FaTrash, FaUsers, FaChartLine, FaBook, FaClipboardList, 
  FaBell, FaUsersCog, FaSearch, FaFilter, FaEye, FaChalkboardTeacher, FaDownload, FaUpload
} from 'react-icons/fa';

const AdminLecturers = () => {
  const [lecturers, setLecturers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingLecturer, setEditingLecturer] = useState(null);
  const [viewingLecturer, setViewingLecturer] = useState(null);
  const [search, setSearch] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    role: 'lecturer',
    lecturer_code: '',
    phone: '',
    department: '',
    title: '',
    specialization: ''
  });

  const menuItems = [
    { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Tất cả người dùng' },
    { path: '/admin/students', icon: <FaUsers />, label: 'Sinh viên' },
    { path: '/admin/lecturers', icon: <FaChalkboardTeacher />, label: 'Giảng viên' },
    { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
    { path: '/admin/periods', icon: <FaClipboardList />, label: 'Đợt đăng ký' },
    { path: '/admin/registrations', icon: <FaClipboardList />, label: 'Duyệt đăng ký' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUsersCog />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchLecturers();
  }, []);

  const fetchLecturers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAll({ role: 'lecturer' });
      console.log('Fetched lecturers:', response.data.data);
      setLecturers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching lecturers:', error);
      toast.error('Không thể tải danh sách giảng viên');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      full_name: '',
      role: 'lecturer',
      lecturer_code: '',
      phone: '',
      department: '',
      title: '',
      specialization: ''
    });
    setEditingLecturer(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (lecturer) => {
    setEditingLecturer(lecturer);
    setFormData({
      username: lecturer.username,
      email: lecturer.email,
      password: '',
      full_name: lecturer.full_name,
      role: 'lecturer',
      lecturer_code: lecturer.lecturer_code || '',
      phone: lecturer.phone || '',
      department: lecturer.department || '',
      title: lecturer.title || '',
      specialization: lecturer.specialization || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingLecturer) {
        await userAPI.update(editingLecturer.id, formData);
        toast.success('Giảng viên đã được cập nhật!');
      } else {
        await userAPI.create(formData);
        toast.success('Giảng viên mới đã được tạo!');
      }
      
      setShowModal(false);
      resetForm();
      fetchLecturers();
    } catch (error) {
      console.error('Error saving lecturer:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin giảng viên');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa giảng viên này?')) return;
    
    try {
      await userAPI.delete(id);
      toast.success('Giảng viên đã được xóa!');
      fetchLecturers();
    } catch (error) {
      console.error('Error deleting lecturer:', error);
      toast.error('Không thể xóa giảng viên này');
    }
  };

  const viewDetails = (lecturer) => {
    setViewingLecturer(lecturer);
    setShowDetailModal(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const filteredLecturers = lecturers.filter(lecturer => 
    lecturer.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    lecturer.username?.toLowerCase().includes(search.toLowerCase()) ||
    lecturer.email?.toLowerCase().includes(search.toLowerCase()) ||
    lecturer.lecturer_code?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { 
      header: 'Mã giảng viên',
      accessor: 'lecturer_code',
    },
    { 
      header: 'Họ tên',
      accessor: 'full_name',
      width: '25%'
    },
    { 
      header: 'Email',
      accessor: 'email',
      width: '20%'
    },
    { 
      header: 'Khoa/Bộ môn',
      accessor: 'department'
    },
    {
      header: 'Trạng thái',
      render: (row) => (
        <span className={`status-badge ${row.is_active ? 'success' : 'danger'}`}>
          {row.is_active ? 'Hoạt động' : 'Bị khóa'}
        </span>
      )
    },
    {
      header: 'Thao tác',
      render: (row) => (
        <div className="action-buttons">
          <button 
            onClick={() => viewDetails(row)}
            className="btn-icon info"
            title="Xem chi tiết"
          >
            <FaEye />
          </button>
          <button 
            onClick={() => openEditModal(row)}
            className="btn-icon warning"
            title="Chỉnh sửa"
          >
            <FaEdit />
          </button>
          <button 
            onClick={() => handleDelete(row.id)}
            className="btn-icon danger"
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
      <div className="admin-lecturers-page">
        <div className="page-header">
          <h1><FaChalkboardTeacher /> Quản lý giảng viên</h1>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FaPlus /> Thêm giảng viên
          </button>
        </div>

        <Card>
          <div className="filters">
            <div className="search-box">
              <FaSearch />
              <input 
                type="text"
                placeholder="Tìm kiếm giảng viên..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card>
          <Table 
            columns={columns}
            data={filteredLecturers}
            loading={loading}
            emptyMessage="Không có giảng viên nào"
          />
        </Card>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            resetForm();
          }}
          title={editingLecturer ? "Chỉnh sửa giảng viên" : "Thêm giảng viên mới"}
          size="large"
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Tên đăng nhập</label>
                <input 
                  type="text" 
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  disabled={editingLecturer}
                  placeholder="Tên đăng nhập"
                />
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="Email"
                />
              </div>

              <div className="form-group">
                <label>Mật khẩu {editingLecturer && "(để trống nếu không thay đổi)"}</label>
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required={!editingLecturer}
                  placeholder={editingLecturer ? "Để trống nếu không thay đổi" : "Mật khẩu"}
                />
              </div>

              <div className="form-group">
                <label>Họ và tên</label>
                <input 
                  type="text" 
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  required
                  placeholder="Họ và tên"
                />
              </div>

              <div className="form-group">
                <label>Mã giảng viên</label>
                <input 
                  type="text" 
                  name="lecturer_code"
                  value={formData.lecturer_code}
                  onChange={handleInputChange}
                  placeholder="Mã giảng viên"
                />
              </div>

              <div className="form-group">
                <label>Số điện thoại</label>
                <input 
                  type="text" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Số điện thoại"
                />
              </div>

              <div className="form-group">
                <label>Khoa/Bộ môn</label>
                <input 
                  type="text" 
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="Khoa/Bộ môn"
                />
              </div>

              <div className="form-group">
                <label>Học hàm/Học vị</label>
                <select
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                >
                  <option value="">-- Chọn học hàm/học vị --</option>
                  <option value="TS">Tiến sĩ (TS)</option>
                  <option value="ThS">Thạc sĩ (ThS)</option>
                  <option value="GS">Giáo sư (GS)</option>
                  <option value="PGS">Phó giáo sư (PGS)</option>
                  <option value="GS.TS">Giáo sư, Tiến sĩ (GS.TS)</option>
                  <option value="PGS.TS">Phó giáo sư, Tiến sĩ (PGS.TS)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Chuyên ngành</label>
                <input 
                  type="text" 
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleInputChange}
                  placeholder="Chuyên ngành"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => {
                setShowModal(false);
                resetForm();
              }}>Hủy</button>
              <button type="submit" className="btn btn-primary">
                {editingLecturer ? "Cập nhật" : "Thêm mới"}
              </button>
            </div>
          </form>
        </Modal>

        {/* Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết giảng viên"
        >
          {viewingLecturer && (
            <div className="user-details">
              <div className="detail-section">
                <h3>Thông tin cơ bản</h3>
                
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Họ và tên:</span>
                    <span className="value">{viewingLecturer.full_name}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Tên đăng nhập:</span>
                    <span className="value">{viewingLecturer.username}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Email:</span>
                    <span className="value">{viewingLecturer.email}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Mã giảng viên:</span>
                    <span className="value">{viewingLecturer.lecturer_code || '---'}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Số điện thoại:</span>
                    <span className="value">{viewingLecturer.phone || '---'}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Khoa/Bộ môn:</span>
                    <span className="value">{viewingLecturer.department || '---'}</span>
                  </div>

                  <div className="detail-item">
                    <span className="label">Học hàm/Học vị:</span>
                    <span className="value">{viewingLecturer.title || '---'}</span>
                  </div>

                  <div className="detail-item">
                    <span className="label">Chuyên ngành:</span>
                    <span className="value">{viewingLecturer.specialization || '---'}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Trạng thái:</span>
                    <span className={`value ${viewingLecturer.is_active ? 'text-success' : 'text-danger'}`}>
                      {viewingLecturer.is_active ? 'Đang hoạt động' : 'Bị khóa'}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Ngày tạo:</span>
                    <span className="value">{formatDate(viewingLecturer.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="detail-actions">
                <button className="btn btn-primary" onClick={() => {
                  setShowDetailModal(false);
                  openEditModal(viewingLecturer);
                }}>
                  <FaEdit /> Chỉnh sửa
                </button>
                <button className="btn btn-danger" onClick={() => {
                  setShowDetailModal(false);
                  handleDelete(viewingLecturer.id);
                }}>
                  <FaTrash /> Xóa
                </button>
              </div>
            </div>
          )}
        </Modal>
      </div>

      <style>{`
        .admin-lecturers-page {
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
          color: var(--text-color);
        }

        .filters {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          padding: 20px;
        }

        .search-box {
          flex: 1;
          display: flex;
          align-items: center;
          background: white;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 8px 15px;
          max-width: 400px;
        }

        .search-box svg {
          color: var(--text-light);
          margin-right: 10px;
        }

        .search-box input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 14px;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .filter-label {
          display: flex;
          align-items: center;
          gap: 5px;
          color: var(--text-light);
          font-weight: 500;
          font-size: 14px;
        }

        .filter-select {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 8px 15px;
          font-size: 14px;
          outline: none;
        }

        .action-buttons {
          display: flex;
          gap: 5px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 15px;
          margin-top: 20px;
        }

        .status-badge {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }

        .status-badge.success {
          background-color: #d4edda;
          color: #155724;
        }

        .status-badge.danger {
          background-color: #f8d7da;
          color: #721c24;
        }

        .user-details .detail-section {
          background: #f9f9f9;
          padding: 20px;
          border-radius: var(--radius-md);
          margin-bottom: 20px;
        }

        .user-details .detail-section h3 {
          margin-top: 0;
          margin-bottom: 15px;
          font-size: 18px;
          color: var(--primary-color);
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 10px;
        }

        .detail-item .label {
          font-size: 12px;
          color: var(--text-light);
          margin-bottom: 5px;
        }

        .detail-item .value {
          font-size: 16px;
          font-weight: 500;
        }

        .detail-actions {
          display: flex;
          justify-content: flex-end;
          gap: 15px;
          margin-top: 20px;
        }

        select {
          width: 100%;
          padding: 10px 15px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          background-color: white;
          font-size: 14px;
        }
      `}</style>
    </Layout>
  );
};

export default AdminLecturers;

import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import { userAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { 
  FaPlus, FaEdit, FaTrash, FaUsers, FaChartLine, FaBook, FaClipboardList, 
  FaBell, FaUsersCog, FaSearch, FaFilter, FaEye, FaUserGraduate, FaDownload, FaUpload
} from 'react-icons/fa';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [search, setSearch] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    role: 'student',
    student_id: '',
    phone: '',
    department: '',
    major: ''
  });

  const menuItems = [
    { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Tất cả người dùng' },
    { path: '/admin/students', icon: <FaUserGraduate />, label: 'Sinh viên' },
    { path: '/admin/lecturers', icon: <FaUsersCog />, label: 'Giảng viên' },
    { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
    { path: '/admin/periods', icon: <FaClipboardList />, label: 'Đợt đăng ký' },
    { path: '/admin/registrations', icon: <FaClipboardList />, label: 'Duyệt đăng ký' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUsersCog />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAll({ role: 'student' });
      console.log('Fetched students:', response.data.data);
      setStudents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Không thể tải danh sách sinh viên');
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
      role: 'student',
      student_id: '',
      phone: '',
      department: '',
      major: ''
    });
    setEditingStudent(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormData({
      username: student.username,
      email: student.email,
      password: '',
      full_name: student.full_name,
      role: 'student',
      student_id: student.student_id || '',
      phone: student.phone || '',
      department: student.department || '',
      major: student.major || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingStudent) {
        await userAPI.update(editingStudent.id, formData);
        toast.success('Sinh viên đã được cập nhật!');
      } else {
        await userAPI.create(formData);
        toast.success('Sinh viên mới đã được tạo!');
      }
      
      setShowModal(false);
      resetForm();
      fetchStudents();
    } catch (error) {
      console.error('Error saving student:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu thông tin sinh viên');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sinh viên này?')) return;
    
    try {
      await userAPI.delete(id);
      toast.success('Sinh viên đã được xóa!');
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
      toast.error('Không thể xóa sinh viên này');
    }
  };

  const viewDetails = (student) => {
    setViewingStudent(student);
    setShowDetailModal(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const filteredStudents = students.filter(student => 
    student.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    student.username?.toLowerCase().includes(search.toLowerCase()) ||
    student.email?.toLowerCase().includes(search.toLowerCase()) ||
    student.student_id?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { 
      header: 'Mã sinh viên',
      accessor: 'student_id',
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
      header: 'Số điện thoại',
      accessor: 'phone'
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
      <div className="admin-students-page">
        <div className="page-header">
          <h1><FaUserGraduate /> Quản lý sinh viên</h1>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FaPlus /> Thêm sinh viên
          </button>
        </div>

        <Card>
          <div className="filters">
            <div className="search-box">
              <FaSearch />
              <input 
                type="text"
                placeholder="Tìm kiếm sinh viên..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card>
          <Table 
            columns={columns}
            data={filteredStudents}
            loading={loading}
            emptyMessage="Không có sinh viên nào"
          />
        </Card>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            resetForm();
          }}
          title={editingStudent ? "Chỉnh sửa sinh viên" : "Thêm sinh viên mới"}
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
                  disabled={editingStudent}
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
                <label>Mật khẩu {editingStudent && "(để trống nếu không thay đổi)"}</label>
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required={!editingStudent}
                  placeholder={editingStudent ? "Để trống nếu không thay đổi" : "Mật khẩu"}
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
                <label>Mã sinh viên</label>
                <input 
                  type="text" 
                  name="student_id"
                  value={formData.student_id}
                  onChange={handleInputChange}
                  placeholder="Mã sinh viên"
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
                <label>Khoa</label>
                <input 
                  type="text" 
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="Khoa"
                />
              </div>

              <div className="form-group">
                <label>Chuyên ngành</label>
                <input 
                  type="text" 
                  name="major"
                  value={formData.major}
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
                {editingStudent ? "Cập nhật" : "Thêm mới"}
              </button>
            </div>
          </form>
        </Modal>

        {/* Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết sinh viên"
        >
          {viewingStudent && (
            <div className="user-details">
              <div className="detail-section">
                <h3>Thông tin cơ bản</h3>
                
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Họ và tên:</span>
                    <span className="value">{viewingStudent.full_name}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Tên đăng nhập:</span>
                    <span className="value">{viewingStudent.username}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Email:</span>
                    <span className="value">{viewingStudent.email}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Mã sinh viên:</span>
                    <span className="value">{viewingStudent.student_id || '---'}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Số điện thoại:</span>
                    <span className="value">{viewingStudent.phone || '---'}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Trạng thái:</span>
                    <span className={`value ${viewingStudent.is_active ? 'text-success' : 'text-danger'}`}>
                      {viewingStudent.is_active ? 'Đang hoạt động' : 'Bị khóa'}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="label">Ngày tạo:</span>
                    <span className="value">{formatDate(viewingStudent.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="detail-actions">
                <button className="btn btn-primary" onClick={() => {
                  setShowDetailModal(false);
                  openEditModal(viewingStudent);
                }}>
                  <FaEdit /> Chỉnh sửa
                </button>
                <button className="btn btn-danger" onClick={() => {
                  setShowDetailModal(false);
                  handleDelete(viewingStudent.id);
                }}>
                  <FaTrash /> Xóa
                </button>
              </div>
            </div>
          )}
        </Modal>
      </div>

      <style>{`
        .admin-students-page {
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
      `}</style>
    </Layout>
  );
};

export default AdminStudents;

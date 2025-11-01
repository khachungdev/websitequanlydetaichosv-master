import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import { userAPI, authAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { 
  FaPlus, FaEdit, FaTrash, FaUsers, FaChartLine, FaBook, FaClipboardList, 
  FaBell, FaUsersCog, FaSearch, FaFilter, FaEye, FaCheck, FaTimes, 
  FaDownload, FaUpload, FaKey, FaUserCheck, FaUserTimes
} from 'react-icons/fa';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    status: '',
    sortBy: 'created_at',
    sortOrder: 'desc'
  });

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    role: 'student',
    student_id: '',
    lecturer_code: '',
    phone: '',
    department: '',
    major: ''
  });

  const [stats, setStats] = useState({
    total_users: 0,
    total_students: 0,
    total_lecturers: 0,
    total_admins: 0,
    active_users: 0
  });

  const menuItems = [
    { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Tất cả người dùng' },
    { path: '/admin/students', icon: <FaUsers />, label: 'Sinh viên' },
    { path: '/admin/lecturers', icon: <FaUsersCog />, label: 'Giảng viên' },
    { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
    { path: '/admin/periods', icon: <FaClipboardList />, label: 'Đợt đăng ký' },
    { path: '/admin/registrations', icon: <FaClipboardList />, label: 'Duyệt đăng ký' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUsersCog />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [users, filters]);

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAll();
      setUsers(response.data.data);
    } catch (error) {
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await userAPI.getStatistics();
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch user statistics');
    }
  };

  const applyFilters = () => {
    let filtered = [...users];

    // Search filter
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(user => 
        user.username.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        user.full_name.toLowerCase().includes(search) ||
        (user.student_id && user.student_id.toLowerCase().includes(search))
      );
    }

    // Role filter
    if (filters.role) {
      filtered = filtered.filter(user => user.role === filters.role);
    }

    // Status filter
    if (filters.status) {
      const isActive = filters.status === 'active';
      filtered = filtered.filter(user => user.is_active === isActive);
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

    setFilteredUsers(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await userAPI.update(editingUser.id, formData);
        toast.success('Cập nhật người dùng thành công!');
      } else {
        await userAPI.create(formData);
        toast.success('Thêm người dùng thành công!');
      }
      
      fetchUsers();
      fetchStats();
      resetModal();
    } catch (error) {
      toast.error('Có lỗi xảy ra: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      full_name: '',
      role: 'student',
      student_id: '',
      lecturer_code: '',
      phone: '',
      department: '',
      major: ''
    });
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '', // Don't populate password
      full_name: user.full_name,
      role: user.role,
      student_id: user.student_id || '',
      lecturer_code: user.lecturer_code || '',
      phone: user.phone || '',
      department: user.department || '',
      major: user.major || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;
    
    try {
      await userAPI.delete(userId);
      toast.success('Xóa người dùng thành công!');
      fetchUsers();
      fetchStats();
    } catch (error) {
      toast.error('Có lỗi xảy ra khi xóa người dùng');
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) {
      toast.warning('Vui lòng chọn ít nhất một người dùng');
      return;
    }

    const confirmMessage = action === 'activate' 
      ? `Bạn có chắc chắn muốn kích hoạt ${selectedUsers.length} người dùng?`
      : `Bạn có chắc chắn muốn vô hiệu hóa ${selectedUsers.length} người dùng?`;

    if (!window.confirm(confirmMessage)) return;

    try {
      const promises = selectedUsers.map(userId => 
        userAPI.update(userId, { is_active: action === 'activate' })
      );
      
      await Promise.all(promises);
      toast.success(`${action === 'activate' ? 'Kích hoạt' : 'Vô hiệu hóa'} người dùng thành công!`);
      fetchUsers();
      fetchStats();
      setSelectedUsers([]);
    } catch (error) {
      toast.error('Có lỗi xảy ra khi thực hiện thao tác');
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      }
      return [...prev, userId];
    });
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const exportUsers = () => {
    const csvData = filteredUsers.map(user => ({
      'Username': user.username,
      'Email': user.email,
      'Họ và tên': user.full_name,
      'Vai trò': user.role === 'student' ? 'Sinh viên' : user.role === 'lecturer' ? 'Giảng viên' : 'Admin',
      'Mã sinh viên': user.student_id || '',
      'Số điện thoại': user.phone || '',
      'Trạng thái': user.is_active ? 'Hoạt động' : 'Vô hiệu',
      'Ngày tạo': new Date(user.created_at).toLocaleDateString('vi-VN')
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `users_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Xuất danh sách người dùng thành công!');
  };

  const viewUserDetails = (user) => {
    setViewingUser(user);
    setShowDetailModal(true);
  };

  const resetPassword = async (userId) => {
    if (!window.confirm('Bạn có chắc chắn muốn reset password cho người dùng này?')) return;
    
    try {
      // Generate a temporary password
      const tempPassword = Math.random().toString(36).slice(-8);
      await userAPI.update(userId, { password: tempPassword });
      
      toast.success(`Reset password thành công! Password mới: ${tempPassword}`);
      // In production, you would send this via email instead of showing in toast
    } catch (error) {
      toast.error('Có lỗi xảy ra khi reset password');
    }
  };

  const columns = [
    {
      key: 'select',
      title: (
        <input
          type="checkbox"
          checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
          onChange={handleSelectAll}
        />
      ),
      render: (user) => (
        <input
          type="checkbox"
          checked={selectedUsers.includes(user.id)}
          onChange={() => handleSelectUser(user.id)}
        />
      )
    },
    {
      key: 'username',
      title: 'Tên đăng nhập',
      render: (user) => (
        <div className="user-info">
          <strong>{user.username}</strong>
          <br />
          <small className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
            {user.is_active ? 'Hoạt động' : 'Vô hiệu'}
          </small>
        </div>
      )
    },
    {
      key: 'full_name',
      title: 'Họ và tên',
      render: (user) => (
        <div>
          <div>{user.full_name}</div>
          <small className="text-muted">{user.email}</small>
        </div>
      )
    },
    {
      key: 'role',
      title: 'Vai trò',
      render: (user) => (
        <span className={`role-badge ${user.role}`}>
          {user.role === 'student' ? 'Sinh viên' : 
           user.role === 'lecturer' ? 'Giảng viên' : 'Admin'}
        </span>
      )
    },
    {
      key: 'student_id',
      title: 'Mã SV/GV',
      render: (user) => user.student_id || user.lecturer_code || '-'
    },
    {
      key: 'phone',
      title: 'Số điện thoại',
      render: (user) => user.phone || '-'
    },
    {
      key: 'created_at',
      title: 'Ngày tạo',
      render: (user) => new Date(user.created_at).toLocaleDateString('vi-VN')
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (user) => (
        <div className="actions">
          <button
            onClick={() => viewUserDetails(user)}
            className="btn btn-sm btn-outline-info"
            title="Xem chi tiết"
          >
            <FaEye />
          </button>
          <button
            onClick={() => handleEdit(user)}
            className="btn btn-sm btn-outline-primary"
            title="Chỉnh sửa"
          >
            <FaEdit />
          </button>
          <button
            onClick={() => resetPassword(user.id)}
            className="btn btn-sm btn-outline-warning"
            title="Reset password"
          >
            <FaKey />
          </button>
          <button
            onClick={() => handleDelete(user.id)}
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
      <div className="admin-users">
        <div className="page-header">
          <h1><FaUsers /> Quản lý người dùng</h1>
          <div className="page-actions">
            <button onClick={exportUsers} className="btn btn-success">
              <FaDownload /> Xuất danh sách
            </button>
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <FaPlus /> Thêm người dùng
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <Card title="Tổng người dùng" value={stats.total_users} className="stat-card" />
          <Card title="Sinh viên" value={stats.total_students} className="stat-card student" />
          <Card title="Giảng viên" value={stats.total_lecturers} className="stat-card lecturer" />
          <Card title="Admin" value={stats.total_admins} className="stat-card admin" />
          <Card title="Đang hoạt động" value={stats.active_users} className="stat-card active" />
        </div>

        {/* Filters */}
        <Card className="filters-card">
          <div className="filters">
            <div className="filter-group">
              <FaSearch />
              <input
                type="text"
                placeholder="Tìm kiếm người dùng..."
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />
            </div>
            
            <div className="filter-group">
              <FaFilter />
              <select
                value={filters.role}
                onChange={(e) => setFilters({...filters, role: e.target.value})}
              >
                <option value="">Tất cả vai trò</option>
                <option value="student">Sinh viên</option>
                <option value="lecturer">Giảng viên</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="filter-group">
              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="active">Hoạt động</option>
                <option value="inactive">Vô hiệu</option>
              </select>
            </div>

            <div className="filter-group">
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
              >
                <option value="created_at">Ngày tạo</option>
                <option value="full_name">Họ tên</option>
                <option value="username">Tên đăng nhập</option>
                <option value="role">Vai trò</option>
              </select>
            </div>

            <div className="filter-group">
              <select
                value={filters.sortOrder}
                onChange={(e) => setFilters({...filters, sortOrder: e.target.value})}
              >
                <option value="desc">Giảm dần</option>
                <option value="asc">Tăng dần</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <Card className="bulk-actions-card">
            <div className="bulk-actions">
              <span>Đã chọn {selectedUsers.length} người dùng</span>
              <div className="bulk-buttons">
                <button
                  onClick={() => handleBulkAction('activate')}
                  className="btn btn-success"
                >
                  <FaUserCheck /> Kích hoạt
                </button>
                <button
                  onClick={() => handleBulkAction('deactivate')}
                  className="btn btn-warning"
                >
                  <FaUserTimes /> Vô hiệu hóa
                </button>
              </div>
            </div>
          </Card>
        )}

        {/* Users Table */}
        <Card>
          <Table
            columns={columns}
            data={filteredUsers}
            loading={loading}
            emptyMessage="Không có người dùng nào"
          />
        </Card>

        {/* Add/Edit User Modal */}
        <Modal
          isOpen={showModal}
          onClose={resetModal}
          title={editingUser ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Tên đăng nhập</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  required
                  disabled={editingUser} // Disable username editing
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Họ và tên</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Vai trò</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  required
                >
                  <option value="student">Sinh viên</option>
                  <option value="lecturer">Giảng viên</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {!editingUser && (
                <div className="form-group">
                  <label>Mật khẩu</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required={!editingUser}
                    placeholder={editingUser ? "Để trống nếu không đổi" : ""}
                  />
                </div>
              )}

              {formData.role === 'student' && (
                <div className="form-group">
                  <label>Mã sinh viên</label>
                  <input
                    type="text"
                    value={formData.student_id}
                    onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                  />
                </div>
              )}

              {formData.role === 'lecturer' && (
                <div className="form-group">
                  <label>Mã giảng viên</label>
                  <input
                    type="text"
                    value={formData.lecturer_code}
                    onChange={(e) => setFormData({...formData, lecturer_code: e.target.value})}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Số điện thoại</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Khoa/Bộ môn</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                />
              </div>

              {formData.role === 'student' && (
                <div className="form-group">
                  <label>Ngành học</label>
                  <input
                    type="text"
                    value={formData.major}
                    onChange={(e) => setFormData({...formData, major: e.target.value})}
                  />
                </div>
              )}
            </div>

            <div className="form-actions">
              <button type="button" onClick={resetModal} className="btn btn-secondary">
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                {editingUser ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </form>
        </Modal>

        {/* User Detail Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Chi tiết người dùng"
        >
          {viewingUser && (
            <div className="user-details">
              <div className="detail-grid">
                <div className="detail-item">
                  <label>Tên đăng nhập:</label>
                  <span>{viewingUser.username}</span>
                </div>
                <div className="detail-item">
                  <label>Email:</label>
                  <span>{viewingUser.email}</span>
                </div>
                <div className="detail-item">
                  <label>Họ và tên:</label>
                  <span>{viewingUser.full_name}</span>
                </div>
                <div className="detail-item">
                  <label>Vai trò:</label>
                  <span className={`role-badge ${viewingUser.role}`}>
                    {viewingUser.role === 'student' ? 'Sinh viên' : 
                     viewingUser.role === 'lecturer' ? 'Giảng viên' : 'Admin'}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Trạng thái:</label>
                  <span className={`status-badge ${viewingUser.is_active ? 'active' : 'inactive'}`}>
                    {viewingUser.is_active ? 'Hoạt động' : 'Vô hiệu'}
                  </span>
                </div>
                {viewingUser.student_id && (
                  <div className="detail-item">
                    <label>Mã sinh viên:</label>
                    <span>{viewingUser.student_id}</span>
                  </div>
                )}
                {viewingUser.lecturer_code && (
                  <div className="detail-item">
                    <label>Mã giảng viên:</label>
                    <span>{viewingUser.lecturer_code}</span>
                  </div>
                )}
                {viewingUser.phone && (
                  <div className="detail-item">
                    <label>Số điện thoại:</label>
                    <span>{viewingUser.phone}</span>
                  </div>
                )}
                {viewingUser.department && (
                  <div className="detail-item">
                    <label>Khoa/Bộ môn:</label>
                    <span>{viewingUser.department}</span>
                  </div>
                )}
                {viewingUser.major && (
                  <div className="detail-item">
                    <label>Ngành học:</label>
                    <span>{viewingUser.major}</span>
                  </div>
                )}
                <div className="detail-item">
                  <label>Ngày tạo:</label>
                  <span>{new Date(viewingUser.created_at).toLocaleString('vi-VN')}</span>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>

      <style>{`
        .admin-users {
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
          background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
          color: white;
          border: none;
        }

        .stat-card.student {
          background: linear-gradient(135deg, #28a745, #20c997);
        }

        .stat-card.lecturer {
          background: linear-gradient(135deg, #007bff, #6610f2);
        }

        .stat-card.admin {
          background: linear-gradient(135deg, #dc3545, #fd7e14);
        }

        .stat-card.active {
          background: linear-gradient(135deg, #20c997, #28a745);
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

        .bulk-actions-card {
          margin-bottom: 20px;
          background: #f8f9fa;
          border-left: 4px solid var(--primary-color);
        }

        .bulk-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .bulk-buttons {
          display: flex;
          gap: 10px;
        }

        .user-info strong {
          color: var(--text-color);
        }

        .status-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .status-badge.active {
          background: #d4edda;
          color: #155724;
        }

        .status-badge.inactive {
          background: #f8d7da;
          color: #721c24;
        }

        .role-badge {
          padding: 4px 12px;
          border-radius: 16px;
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
        }

        .role-badge.student {
          background: #e1f5fe;
          color: #01579b;
        }

        .role-badge.lecturer {
          background: #f3e5f5;
          color: #4a148c;
        }

        .role-badge.admin {
          background: #ffebee;
          color: #b71c1c;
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

        .form-group label {
          margin-bottom: 8px;
          font-weight: 500;
          color: var(--text-color);
        }

        .form-group input,
        .form-group select {
          padding: 12px;
          border: 2px solid var(--border-color);
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(52, 144, 220, 0.1);
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 15px;
          padding-top: 20px;
          border-top: 1px solid var(--border-color);
        }

        .user-details {
          padding: 20px 0;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item label {
          font-weight: 600;
          color: var(--text-color);
          font-size: 14px;
        }

        .detail-item span {
          color: var(--text-light);
          font-size: 16px;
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

          .bulk-actions {
            flex-direction: column;
            gap: 15px;
            text-align: center;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </Layout>
  );
};

export default AdminUsers;
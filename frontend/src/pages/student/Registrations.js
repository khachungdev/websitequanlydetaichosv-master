import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import { registrationAPI, progressAPI, reportAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { FaTrash, FaBook, FaClipboardList, FaChartLine, FaBell, FaUser, FaEye } from 'react-icons/fa';
import Modal from '../../components/Modal';

const StudentRegistrations = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [progress, setProgress] = useState([]);
  const [reports, setReports] = useState([]);

  const menuItems = [
    { path: '/student', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/student/topics', icon: <FaBook />, label: 'Đề tài' },
    { path: '/student/registrations', icon: <FaClipboardList />, label: 'Đăng ký của tôi' },
    { path: '/student/internship', icon: <FaClipboardList />, label: 'Thông tin thực tập' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await registrationAPI.getAll({ student_id: user.id });
      setRegistrations(response.data.data);
    } catch (error) {
      toast.error('Không thể tải danh sách đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id, status) => {
    if (status === 'approved') {
      toast.error('Không thể hủy đăng ký đã được duyệt. Vui lòng liên hệ giảng viên.');
      return;
    }

    if (!window.confirm('Bạn có chắc muốn hủy đăng ký này?')) return;

    try {
      await registrationAPI.delete(id);
      toast.success('Đã hủy đăng ký');
      fetchRegistrations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Không thể hủy đăng ký');
    }
  };

  const handleViewDetails = async (registration) => {
    setSelectedRegistration(registration);

    try {
      const [progressRes, reportsRes] = await Promise.all([
        progressAPI.getByRegistration(registration.id),
        reportAPI.getByRegistration(registration.id)
      ]);

      setProgress(progressRes.data.data);
      setReports(reportsRes.data.data);
      setShowDetailModal(true);
    } catch (error) {
      toast.error('Không thể tải chi tiết');
    }
  };

  const columns = [
    { header: 'Đề tài', accessor: 'topic_title', width: '35%' },
    { header: 'Giảng viên', accessor: 'lecturer_name' },
    {
      header: 'Ngày đăng ký',
      render: (row) => new Date(row.registration_date).toLocaleDateString('vi-VN')
    },
    {
      header: 'Trạng thái',
      render: (row) => (
        <span className={`badge ${row.status}`}>
          {row.status === 'pending' ? 'Chờ duyệt' :
            row.status === 'approved' ? 'Đã duyệt' : 'Từ chối'}
        </span>
      )
    },
    {
      header: 'Thao tác',
      render: (row) => (
        <div className="action-buttons">
          {row.status === 'approved' && (
            <button className="btn-icon primary" onClick={() => handleViewDetails(row)} title="Xem chi tiết">
              <FaEye />
            </button>
          )}
          {row.status === 'pending' && (
            <button className="btn-icon danger" onClick={() => handleCancel(row.id, row.status)} title="Hủy">
              <FaTrash />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <Layout menuItems={menuItems}>
      <h1 style={{ marginBottom: '30px', color: 'var(--text-color)' }}>Đăng ký của tôi</h1>

      <Card>
        <Table
          columns={columns}
          data={registrations}
          loading={loading}
          emptyMessage="Bạn chưa có đăng ký nào"
        />
      </Card>

      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Chi tiết đăng ký"
        size="large"
      >
        {selectedRegistration && (
          <div>
            <div style={{ marginBottom: '20px', padding: '15px', background: 'var(--bg-light)', borderRadius: '8px' }}>
              <h3 style={{ marginBottom: '10px' }}>{selectedRegistration.topic_title}</h3>
              <p style={{ color: 'var(--text-light)' }}>Giảng viên: {selectedRegistration.lecturer_name}</p>
              <p style={{ color: 'var(--text-light)' }}>
                Ngày duyệt: {selectedRegistration.approval_date ?
                  new Date(selectedRegistration.approval_date).toLocaleDateString('vi-VN') : 'Chưa duyệt'}
              </p>
            </div>

            <h4 style={{ marginBottom: '15px' }}>Tiến độ ({progress.length})</h4>
            {progress.length === 0 ? (
              <p style={{ color: 'var(--text-light)', marginBottom: '20px' }}>Chưa có cập nhật tiến độ</p>
            ) : (
              <div style={{ marginBottom: '30px' }}>
                {progress.map((item, index) => (
                  <div key={index} style={{
                    padding: '15px',
                    marginBottom: '10px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px'
                  }}>
                    <h5 style={{ marginBottom: '8px' }}>{item.title}</h5>
                    <p style={{ fontSize: '14px', color: 'var(--text-color)', marginBottom: '8px' }}>
                      {item.description}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-light)' }}>
                      <span>Tiến độ: {item.progress_percentage}%</span>
                      <span>{new Date(item.submitted_at).toLocaleDateString('vi-VN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <h4 style={{ marginBottom: '15px' }}>Báo cáo ({reports.length})</h4>
            {reports.length === 0 ? (
              <p style={{ color: 'var(--text-light)' }}>Chưa có báo cáo nào</p>
            ) : (
              <div>
                {reports.map((report, index) => (
                  <div key={index} style={{
                    padding: '15px',
                    marginBottom: '10px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px'
                  }}>
                    <h5 style={{ marginBottom: '8px' }}>{report.title}</h5>
                    <p style={{ fontSize: '14px', color: 'var(--text-color)', marginBottom: '8px' }}>
                      {report.description}
                    </p>
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                      <span>Ngày nộp: {new Date(report.submitted_at).toLocaleDateString('vi-VN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default StudentRegistrations;


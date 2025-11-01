import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import { topicAPI, periodAPI, registrationAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { FaBook, FaClipboardList, FaChartLine, FaBell, FaUser, FaCheck, FaStar } from 'react-icons/fa';

const StudentTopics = () => {
  const { user } = useAuth();
  const [topics, setTopics] = useState([]);
  const [activePeriod, setActivePeriod] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [notes, setNotes] = useState('');
  const [newTopics, setNewTopics] = useState([]);  // Lưu ID của các đề tài mới để hiển thị đặc biệt

  const menuItems = [
    { path: '/student', icon: <FaChartLine />, label: 'Tổng quan' },
    { path: '/student/topics', icon: <FaBook />, label: 'Đề tài' },
    { path: '/student/registrations', icon: <FaClipboardList />, label: 'Đăng ký của tôi' },
    { path: '/student/internship', icon: <FaClipboardList />, label: 'Thông tin thực tập' },
    { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
    { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' }
  ];

  useEffect(() => {
    fetchTopics();
    fetchActivePeriod();

    // Refresh dữ liệu mỗi 5 giây để nhận đề tài mới từ giảng viên nhanh hơn
    const interval = setInterval(() => {
      fetchTopics(true);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchTopics = async (silent = false) => {
    try {
      if (!silent) setLoading(true);

      // Lấy danh sách đề tài hiện tại
      const currentTopics = [...topics];
      const currentIds = currentTopics.map(t => t.id);

      // Lấy danh sách đề tài mới nhất
      const response = await topicAPI.getAvailable();
      const newTopics = response.data.data || [];

      // Kiểm tra xem có đề tài mới không
      const newAddedTopics = newTopics.filter(topic => !currentIds.includes(topic.id));

      // Cập nhật state
      setTopics(newTopics);

      // Hiển thị thông báo khi có đề tài mới (chỉ khi không phải lần đầu load)
      if (currentTopics.length > 0 && newAddedTopics.length > 0) {
        // Hiển thị toast thông báo - luôn hiển thị kể cả khi silent
        newAddedTopics.forEach(topic => {
          // Sử dụng autoClose: false để thông báo không tự động biến mất
          toast.info(
            <div>
              <strong>Đề tài mới!</strong>
              <p>{topic.title}</p>
              <p><small>Giảng viên: {topic.lecturer_name}</small></p>
              <p><small>Trạng thái: {topic.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'}</small></p>
            </div>,
            {
              autoClose: 10000, // Hiển thị 10 giây
              position: "top-right",
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
              icon: "🔔"
            }
          );
        });

        // Không sử dụng âm thanh vì không có file notification.mp3
        console.log('Có đề tài mới!', newAddedTopics.length);

        // Lưu danh sách đề tài mới để hiệu ứng đặc biệt
        setNewTopics(prev => {
          // Thêm các đề tài mới vào danh sách
          const newIds = newAddedTopics.map(t => t.id);
          const combinedIds = [...prev, ...newIds];

          // Sau 60 giây sẽ bỏ hiệu ứng đặc biệt (tăng từ 30s lên 60s)
          setTimeout(() => {
            setNewTopics(current => current.filter(id => !newIds.includes(id)));
          }, 60000);

          return combinedIds;
        });
      }
    } catch (error) {
      if (!silent) toast.error('Không thể tải danh sách đề tài');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchActivePeriod = async () => {
    try {
      const response = await periodAPI.getActive();
      setActivePeriod(response.data.data);
    } catch (error) {
      // Không hiển thị lỗi ra console nữa
      // console.error('No active period');
    }
  };

  const handleRegister = (topic) => {
    // Cho phép đăng ký ngay cả khi không có đợt đăng ký nào đang mở
    // Nếu không có đợt đăng ký, vẫn cho phép đăng ký nhưng hiển thị thông báo nhỏ hơn
    if (!activePeriod) {
      // Chỉ hiển thị thông báo nhỏ ở dưới góc màn hình
      toast.info('Đăng ký không thuộc đợt đăng ký chính thức', {
        position: "bottom-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      });
    }
    setSelectedTopic(topic);
    setShowModal(true);
  };

  const handleSubmitRegistration = async (e) => {
    e.preventDefault();

    try {
      // Nếu không có đợt đăng ký nào đang mở, sử dụng period_id mặc định là 1
      const periodId = activePeriod ? activePeriod.id : 1;

      await registrationAPI.create({
        topic_id: selectedTopic.id,
        period_id: periodId,
        notes: notes
      });

      toast.success('Đăng ký đề tài thành công! Vui lòng chờ giảng viên duyệt.');
      setShowModal(false);
      setNotes('');
      fetchTopics();
    } catch (error) {
      console.error('Registration error:', error);
      // Hiển thị thông báo lỗi chi tiết từ backend
      const errorMessage = error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Không thể đăng ký đề tài';
      toast.error(errorMessage);
    }
  };

  const columns = [
    {
      header: 'Tiêu đề',
      accessor: 'title',
      width: '35%',
      render: (row) => (
        <div className={`topic-title ${newTopics.includes(row.id) ? 'new-topic' : ''}`}>
          {newTopics.includes(row.id) && (
            <FaStar className="new-topic-star" title="Đề tài mới" />
          )}
          {row.title}
        </div>
      )
    },
    {
      header: 'Giảng viên',
      accessor: 'lecturer_name'
    },
    {
      header: 'Loại',
      render: (row) => (
        <span className="badge">{row.is_internship ? 'Thực tập' : 'Đề tài'}</span>
      )
    },
    {
      header: 'Trạng thái',
      render: (row) => {
        let statusText = 'Bản nháp';
        let statusClass = 'warning';

        if (row.status === 'published') {
          statusText = 'Đã xuất bản';
          statusClass = 'success';
        } else if (row.status === 'full') {
          statusText = 'Đã đủ';
          statusClass = 'danger';
        }

        return <span className={`badge ${statusClass}`}>{statusText}</span>;
      }
    },
    {
      header: 'Sinh viên',
      render: (row) => {
        // Đảm bảo current_students là số
        const currentStudents = parseInt(row.current_students || 0);
        const maxStudents = parseInt(row.max_students || 1);
        const isFull = currentStudents >= maxStudents;

        return (
          <div>
            {currentStudents}/{maxStudents}
            <br />
            <small style={{
              color: isFull ? '#b91c1c' : '#065f46',
              fontSize: '12px'
            }}>
              {isFull ? 'Đã đủ' : 'Còn chỗ'}
            </small>
          </div>
        );
      }
    },
    {
      header: 'Thao tác',
      render: (row) => {
        // Đảm bảo current_students và max_students là số
        const currentStudents = parseInt(row.current_students || 0);
        const maxStudents = parseInt(row.max_students || 1);

        // Chỉ cho phép đăng ký đề tài đã xuất bản và còn chỗ trống
        const isAvailable = row.status === 'published' && currentStudents < maxStudents;

        return (
          <button
            className={`btn-icon ${isAvailable ? 'success' : 'disabled'} ${newTopics.includes(row.id) ? 'new-topic-btn' : ''}`}
            onClick={() => isAvailable && handleRegister(row)}
            title={isAvailable ? "Đăng ký" : "Không thể đăng ký"}
            disabled={!isAvailable}
          >
            {isAvailable ? <><FaCheck /> Đăng ký</> : "Không khả dụng"}
          </button>
        );
      }
    }
  ];

  return (
    <Layout menuItems={menuItems}>
      <h1 style={{ marginBottom: '30px', color: 'var(--text-color)' }}>Danh sách đề tài</h1>

      {activePeriod && (
        <Card style={{ marginBottom: '20px', background: '#d1fae5', borderLeft: '4px solid #10b981' }}>
          <h3 style={{ marginBottom: '10px', color: '#065f46' }}>{activePeriod.name}</h3>
          <p style={{ color: '#047857' }}>
            Thời gian: {new Date(activePeriod.start_date).toLocaleDateString('vi-VN')} - {new Date(activePeriod.end_date).toLocaleDateString('vi-VN')}
          </p>
        </Card>
      )}

      <Card>
        <Table
          columns={columns}
          data={topics}
          loading={loading}
          emptyMessage="Hiện không có đề tài nào có sẵn"
          rowClassName={(row) => newTopics.includes(row.id) ? 'new-topic-row' : ''}
        />
      </Card>

      <style>{`
        @keyframes highlight {
          0% { background-color: rgba(255, 255, 0, 0.2); }
          50% { background-color: rgba(255, 255, 0, 0.4); }
          100% { background-color: rgba(255, 255, 0, 0.2); }
        }
        
        @keyframes fadeInOut {
          0% { opacity: 0.7; }
          50% { opacity: 1; }
          100% { opacity: 0.7; }
        }
        
        .topic-title {
          display: flex;
          align-items: center;
        }
        
        .new-topic {
          animation: highlight 2s ease-in-out infinite;
          border-radius: var(--radius-md);
          padding: 2px 5px;
          position: relative;
        }
        
        .new-topic::after {
          content: "MỚI";
          position: absolute;
          top: -10px;
          right: -10px;
          background-color: #ef4444;
          color: white;
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 10px;
          animation: fadeInOut 1.5s infinite;
          font-weight: bold;
        }
        
        .new-topic-star {
          color: #FFD700;
          margin-right: 8px;
          animation: pulse 1.5s infinite;
        }
        
        .new-topic-btn {
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.7);
        }
        
        .new-topic-row {
          position: relative;
          animation: highlight 2s ease-in-out infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        
        .btn-icon.disabled {
          background-color: #ccc;
          color: #666;
          cursor: not-allowed;
          opacity: 0.7;
        }
        
        .badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
        }
        
        .badge.success {
          background-color: #d1fae5;
          color: #065f46;
        }
        
        .badge.warning {
          background-color: #fef3c7;
          color: #92400e;
        }
        
        .badge.danger {
          background-color: #fee2e2;
          color: #b91c1c;
        }
      `}</style>

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setNotes('');
        }}
        title="Đăng ký đề tài"
      >
        {selectedTopic && (
          <form onSubmit={handleSubmitRegistration}>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ marginBottom: '10px' }}>{selectedTopic.title}</h4>
              <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>
                Giảng viên: {selectedTopic.lecturer_name}
              </p>
              {selectedTopic.description && (
                <p style={{ color: 'var(--text-color)', marginTop: '10px' }}>
                  <strong>Mô tả:</strong> {selectedTopic.description}
                </p>
              )}
              {selectedTopic.requirements && (
                <p style={{ color: 'var(--text-color)', marginTop: '10px' }}>
                  <strong>Yêu cầu:</strong> {selectedTopic.requirements}
                </p>
              )}
            </div>

            <div className="form-group">
              <label>Ghi chú (tùy chọn)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Thêm ghi chú hoặc lý do đăng ký..."
              />
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => {
                setShowModal(false);
                setNotes('');
              }}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                Xác nhận đăng ký
              </button>
            </div>
          </form>
        )}
      </Modal>
    </Layout>
  );
};

export default StudentTopics;


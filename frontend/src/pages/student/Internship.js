import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import { internshipAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { FaBook, FaClipboardList, FaChartLine, FaBell, FaUser } from 'react-icons/fa';

const Internship = () => {
    const { user } = useAuth();
    const [companyName, setCompanyName] = useState('');
    const [companyAddress, setCompanyAddress] = useState('');
    const [supervisorName, setSupervisorName] = useState('');
    const [position, setPosition] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [internships, setInternships] = useState([]);

    const menuItems = [
        { path: '/student', icon: <FaChartLine />, label: 'Tổng quan' },
        { path: '/student/topics', icon: <FaBook />, label: 'Đề tài' },
        { path: '/student/registrations', icon: <FaClipboardList />, label: 'Đăng ký của tôi' },
        { path: '/student/internship', icon: <FaClipboardList />, label: 'Thông tin thực tập' },
        { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
        { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' }
    ];

    // Lấy danh sách thông tin thực tập đã gửi
    const fetchInternships = async () => {
        try {
            const res = await internshipAPI.getAll({ student_id: user.id });
            setInternships(res.data.filter(item => item.student_id === user.id));
        } catch {
            toast.error('Không thể lấy danh sách thực tập');
        }
    };

    useEffect(() => {
        fetchInternships();
    }, []);

    const validateForm = () => {
        if (!companyName.trim()) return 'Tên công ty không được để trống';
        if (!companyAddress.trim()) return 'Địa chỉ công ty không được để trống';
        if (!position.trim()) return 'Vị trí thực tập không được để trống';
        if (!startDate) return 'Vui lòng chọn ngày bắt đầu';
        if (!endDate) return 'Vui lòng chọn ngày kết thúc';
        if (new Date(startDate) > new Date(endDate)) return 'Ngày bắt đầu không được sau ngày kết thúc';
        if (!jobDescription.trim()) return 'Vui lòng mô tả công việc';
        return null; // không lỗi
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Kiểm tra lỗi trước khi gửi
        const errorMsg = validateForm();
        if (errorMsg) {
            toast.warning(errorMsg);
            return;
        }

        setLoading(true);
        try {
            await internshipAPI.create({
                student_id: user.id,
                company_name: companyName.trim(),
                company_address: companyAddress.trim(),
                supervisor_name: supervisorName.trim(),
                position: position.trim(),
                start_date: startDate,
                end_date: endDate,
                job_description: jobDescription.trim()
            });
            toast.success('Gửi thông tin thực tập thành công!');
            // Reset form
            setCompanyName('');
            setCompanyAddress('');
            setSupervisorName('');
            setPosition('');
            setStartDate('');
            setEndDate('');
            setJobDescription('');
            fetchInternships();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi gửi');
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { header: 'Công ty', accessor: 'company_name' },
        { header: 'Địa chỉ', accessor: 'company_address' },
        { header: 'Vị trí', accessor: 'position' },
        {
            header: 'Ngày bắt đầu',
            accessor: 'start_date',
            render: row => row.start_date ? new Date(row.start_date).toLocaleDateString('vi-VN') : ''
        },
        {
            header: 'Ngày kết thúc',
            accessor: 'end_date',
            render: row => row.end_date ? new Date(row.end_date).toLocaleDateString('vi-VN') : ''
        },
        { header: 'Người hướng dẫn', accessor: 'supervisor_name' },
        {
            header: 'Trạng thái',
            render: row => (
                <span className={`badge ${row.status}`}>
                    {row.status === 'pending'
                        ? 'Chờ duyệt'
                        : row.status === 'approved'
                            ? 'Đã duyệt'
                            : 'Từ chối'}
                </span>
            )
        },
        { header: 'Người duyệt', accessor: 'teacher_name' }
    ];

    return (
        <Layout menuItems={menuItems}>
            <h1>Thông tin thực tập</h1>
            <Card>
                <form onSubmit={handleSubmit} className="internship-form">
                    <input
                        placeholder="Tên công ty *"
                        value={companyName}
                        onChange={e => setCompanyName(e.target.value)}
                    />
                    <input
                        placeholder="Địa chỉ công ty *"
                        value={companyAddress}
                        onChange={e => setCompanyAddress(e.target.value)}
                    />
                    <input
                        placeholder="Người hướng dẫn"
                        value={supervisorName}
                        onChange={e => setSupervisorName(e.target.value)}
                    />
                    <input
                        placeholder="Vị trí *"
                        value={position}
                        onChange={e => setPosition(e.target.value)}
                    />
                    <div className="date-group">
                        <div>
                            <label>Ngày bắt đầu *</label>
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        </div>
                        <div>
                            <label>Ngày kết thúc *</label>
                            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                        </div>
                    </div>
                    <textarea
                        placeholder="Mô tả công việc *"
                        value={jobDescription}
                        onChange={e => setJobDescription(e.target.value)}
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Đang gửi...' : 'Gửi thông tin'}
                    </button>
                </form>
            </Card>

            <h1>Thông tin thực tập đã gửi</h1>
            <Card>
                <Table
                    columns={columns}
                    data={internships}
                    loading={loading}
                    emptyMessage="Chưa có thông tin thực tập nào"
                />
            </Card>

            <style>{`
        h1 { color: #065f46; margin: 20px; font-size: 28px; }
        .badge.pending { background-color: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; }
        .badge.approved { background-color: #d1fae5; color: #065f46; padding: 4px 8px; border-radius: 4px; }
        .badge.rejected { background-color: #fee2e2; color: #b91c1c; padding: 4px 8px; border-radius: 4px; }
        .internship-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        .internship-form input,
        .internship-form textarea {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
        }
        .internship-form input:focus,
        .internship-form textarea:focus {
          border-color: #10b981;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
          outline: none;
        }
        .internship-form textarea {
          min-height: 100px;
          resize: vertical;
        }
        .internship-form button {
          background-color: #10b981;
          color: white;
          padding: 10px 15px;
          border: none;
          border-radius: 6px;
          font-size: 16px;
          cursor: pointer;
        }
        .internship-form button:disabled {
          background-color: #9ca3af;
          cursor: not-allowed;
        }
          .date-group {
  display: flex;
  gap: 20px; /* khoảng cách giữa 2 ô */
  flex-wrap: nowrap; /* không cho tự xuống hàng */
  align-items: flex-end; /* căn thẳng hàng dưới cùng */
}

.date-group div {
  flex: 1; /* mỗi ô chiếm đều không gian */
  display: flex;
  flex-direction: column;
}

@media (max-width: 600px) {
  .date-group {
    flex-direction: column; /* khi màn nhỏ thì tự xuống hàng */
  }
}
      `}</style>
        </Layout>
    );
};

export default Internship;

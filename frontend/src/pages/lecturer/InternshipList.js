import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import { internshipAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { FaTrash, FaBook, FaClipboardList, FaChartLine, FaBell, FaUser, FaEye, FaCheck, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const InternshipList = () => {
    const [internships, setInternships] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const menuItems = [
        { path: '/lecturer', icon: <FaChartLine />, label: 'Tổng quan' },
        { path: '/lecturer/topics', icon: <FaBook />, label: 'Đề tài của tôi' },
        { path: '/lecturer/registrations', icon: <FaClipboardList />, label: 'Đăng ký sinh viên' },
        { path: '/lecturer/internships', icon: <FaClipboardList />, label: 'Thông tin thực tập' },
        { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
        { path: '/profile', icon: <FaUser />, label: 'Hồ sơ' }
    ];

    const fetchInternships = async () => {
        try {
            setLoading(true);
            const res = await internshipAPI.getAll();
            setInternships(res.data);
            console.log(res.data);
        } catch (error) {
            toast.error('Không thể tải danh sách thực tập');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInternships();
    }, []);

    const handleStatusChange = async (id, status) => {
        try {
            const teacher_id = user.id;
            const reviewer_note = ''; // nếu muốn có textarea để nhập note
            if (status === 'approved') {
                await internshipAPI.approve(id, teacher_id, reviewer_note);
                toast.success('Đã duyệt thông tin thực tập');
            } else if (status === 'rejected') {
                await internshipAPI.reject(id, teacher_id, reviewer_note);
                toast.success('Đã từ chối thông tin thực tập');
            }
            fetchInternships();
        } catch (error) {
            toast.error('Cập nhật thất bại');
        }
    };



    const columns = [
        { header: 'Sinh viên', accessor: 'student_name' },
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
                    {row.status === 'pending' ? 'Chờ duyệt' : row.status === 'approved' ? 'Đã duyệt' : 'Từ chối'}
                </span>
            )
        },

        { header: 'Người duyệt', accessor: 'teacher_name' },
        {
            header: 'Thao tác',
            render: row => (
                <div style={{ display: 'flex', gap: '8px' }}>
                    {row.status === 'pending' && (
                        <>
                            <button onClick={() => handleStatusChange(row.id, 'approved')} className="btn-icon" title="Duyệt">
                                <FaCheck />
                            </button>
                            <button onClick={() => handleStatusChange(row.id, 'rejected')} className="btn-icon" style={{ color: '#ef4444' }} title="Từ chối">
                                <FaTimes />
                            </button>
                        </>
                    )}
                </div>
            )
        }
    ];

    return (
        <Layout menuItems={menuItems}>
            <h1>Danh sách thông tin thực tập sinh viên</h1>
            <Card>
                <Table
                    columns={columns}
                    data={internships}
                    loading={loading}
                    emptyMessage="Chưa có thông tin thực tập nào"
                />
            </Card>

            <style>{`
        h1 { color: #065f46; margin-bottom: 20px; font-size: 28px; }
        .badge.pending { background-color: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; }
        .badge.approved { background-color: #d1fae5; color: #065f46; padding: 4px 8px; border-radius: 4px; }
        .badge.rejected { background-color: #fee2e2; color: #b91c1c; padding: 4px 8px; border-radius: 4px; }
        .btn-icon { background: none; border: none; cursor: pointer; color: #10b981; font-size: 16px; }
        .btn-icon:hover { opacity: 0.7; }
      `}</style>
        </Layout>
    );
};

export default InternshipList;

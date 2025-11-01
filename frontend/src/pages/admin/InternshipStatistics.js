import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import Card from '../../components/Card';
import Table from '../../components/Table';
import { FaUsers, FaBook, FaClipboardList, FaClock, FaCheckCircle, FaTimesCircle, FaChartLine, FaCog, FaBell, FaUsersCog } from 'react-icons/fa';

import { internshipAPI } from '../../utils/api';

// Hàm format ngày
const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
};

const InternshipStatistics = () => {
    const [data, setData] = useState({ summary: {}, list: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        internshipAPI.getStatistics()
            .then(res => setData(res.data || { summary: {}, list: [] }))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const { summary, list } = data;

    const menuItems = [
        { path: '/admin', icon: <FaChartLine />, label: 'Tổng quan' },
        { path: '/admin/users', icon: <FaUsers />, label: 'Tất cả người dùng' },
        { path: '/admin/students', icon: <FaUsers />, label: 'Sinh viên' },
        { path: '/admin/lecturers', icon: <FaUsersCog />, label: 'Giảng viên' },
        { path: '/admin/topics', icon: <FaBook />, label: 'Quản lý đề tài' },
        { path: '/admin/periods', icon: <FaClipboardList />, label: 'Đợt đăng ký' },
        { path: '/admin/internships', icon: <FaChartLine />, label: 'Thực tập sinh viên' },
        { path: '/admin/registrations', icon: <FaClipboardList />, label: 'Duyệt đăng ký' },
        { path: '/notifications', icon: <FaBell />, label: 'Thông báo' },
        { path: '/profile', icon: <FaUsersCog />, label: 'Hồ sơ' }
    ];

    const columns = [
        { header: 'Sinh viên', accessor: 'student_name' },
        { header: 'Công ty', accessor: 'company_name' },
        { header: 'Vị trí', accessor: 'position' },
        {
            header: 'Trạng thái',
            accessor: 'status',
            render: row => (
                <span className={`badge ${row.status}`}>
                    {row.status === 'pending' ? 'Chờ duyệt' : row.status === 'approved' ? 'Đã duyệt' : 'Từ chối'}
                </span>
            )
        },
        { header: 'Người duyệt', accessor: 'teacher_name' },
        {
            header: 'Thời gian',
            render: row => `${formatDate(row.start_date)} → ${formatDate(row.end_date)}`
        }
    ];

    return (
        <Layout menuItems={menuItems}>
            <h1 style={{ marginBottom: '30px', color: 'var(--text-color)' }}>
                📊 Thống kê & theo dõi thực tập sinh viên
            </h1>

            {/* Tổng quan */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FaUsers style={{ fontSize: '28px', color: '#2563eb' }} />
                        <div>
                            <h3>Tổng sinh viên thực tập</h3>
                            <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{summary.total || 0}</p>
                        </div>
                    </div>
                </Card>

                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FaClock style={{ fontSize: '28px', color: '#f59e0b' }} />
                        <div>
                            <h3>Chờ duyệt</h3>
                            <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{summary.pending || 0}</p>
                        </div>
                    </div>
                </Card>

                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FaCheckCircle style={{ fontSize: '28px', color: '#10b981' }} />
                        <div>
                            <h3>Đã duyệt</h3>
                            <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{summary.approved || 0}</p>
                        </div>
                    </div>
                </Card>

                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <FaTimesCircle style={{ fontSize: '28px', color: '#ef4444' }} />
                        <div>
                            <h3>Từ chối</h3>
                            <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{summary.rejected || 0}</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Bảng chi tiết */}
            <Card>
                <Table
                    columns={columns}
                    data={list}
                    loading={loading}
                    emptyMessage="Không có dữ liệu"
                />
            </Card>

            <style>{`
        .badge.pending { background-color: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; }
        .badge.approved { background-color: #d1fae5; color: #065f46; padding: 4px 8px; border-radius: 4px; }
        .badge.rejected { background-color: #fee2e2; color: #b91c1c; padding: 4px 8px; border-radius: 4px; }
      `}</style>
        </Layout>
    );
};

export default InternshipStatistics;

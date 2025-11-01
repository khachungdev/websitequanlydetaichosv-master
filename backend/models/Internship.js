const db = require('../config/database');

class Internship {
    static async create(data) {
        const { student_id, company_name, company_address, supervisor_name, position, start_date, end_date, job_description } = data;
        const [result] = await db.execute(
            `INSERT INTO internships 
             (student_id, company_name, company_address, supervisor_name, position, start_date, end_date, job_description) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [student_id, company_name, company_address, supervisor_name, position, start_date, end_date, job_description]
        );
        return result.insertId;
    }


    static async getAll() {
        const [rows] = await db.execute(`
        SELECT 
            i.*, 
            s.full_name AS student_name, 
            t.full_name AS teacher_name
        FROM internships i
        JOIN users s ON i.student_id = s.id
        LEFT JOIN users t ON i.teacher_id = t.id
    `);
        return rows;
    }




    static async approve(id, teacher_id) {
        await db.execute(
            `UPDATE internships 
             SET status='approved', teacher_id=?
             WHERE id=?`,
            [teacher_id, id]
        );
    }

    static async reject(id, teacher_id) {
        await db.execute(
            `UPDATE internships 
             SET status='rejected', teacher_id=?
             WHERE id=?`,
            [teacher_id, id]
        );
    }

    static async getStatistics() {
        try {
            const [summary] = await db.execute(`
                SELECT 
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
                    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
                    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
                FROM internships
            `);

            const [list] = await db.execute(`
                SELECT i.*, u.full_name AS student_name, 
                t.full_name AS teacher_name
                FROM internships i
                JOIN users u ON i.student_id = u.id
                LEFT JOIN users t ON i.teacher_id = t.id
                ORDER BY i.id DESC
            `);

            return { summary: summary[0], list };
        } catch (error) {
            console.error("❌ Lỗi khi lấy thống kê:", error);
            throw error;
        }
    }
}

module.exports = Internship;

const db = require('../config/database');

class Report {
  // Create new report
  static async create(reportData) {
    const { registration_id, title, description, file_path, file_name, file_size, submitted_by } = reportData;
    
    const [result] = await db.query(
      `INSERT INTO reports (registration_id, title, description, file_path, file_name, file_size, submitted_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [registration_id, title, description, file_path, file_name, file_size, submitted_by]
    );
    
    return result.insertId;
  }

  // Get reports by registration
  static async findByRegistration(registrationId) {
    const [rows] = await db.query(
      `SELECT r.*, u.full_name as submitted_by_name
       FROM reports r
       LEFT JOIN users u ON r.submitted_by = u.id
       WHERE r.registration_id = ?
       ORDER BY r.submitted_at DESC`,
      [registrationId]
    );
    return rows;
  }

  // Get all reports with filters
  static async findAll(filters = {}) {
    let query = `
      SELECT rep.*, u.full_name as submitted_by_name,
             r.student_id, s.full_name as student_name,
             t.title as topic_title, t.lecturer_id
      FROM reports rep
      LEFT JOIN users u ON rep.submitted_by = u.id
      LEFT JOIN topic_registrations r ON rep.registration_id = r.id
      LEFT JOIN users s ON r.student_id = s.id
      LEFT JOIN thesis_topics t ON r.topic_id = t.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.lecturer_id) {
      query += ' AND t.lecturer_id = ?';
      params.push(filters.lecturer_id);
    }

    if (filters.student_id) {
      query += ' AND r.student_id = ?';
      params.push(filters.student_id);
    }

    query += ' ORDER BY rep.submitted_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Find report by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT r.*, u.full_name as submitted_by_name
       FROM reports r
       LEFT JOIN users u ON r.submitted_by = u.id
       WHERE r.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Delete report
  static async delete(id) {
    const [result] = await db.query('DELETE FROM reports WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Report;


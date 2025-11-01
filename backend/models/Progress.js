const db = require('../config/database');

class Progress {
  // Create new progress update
  static async create(progressData) {
    const { registration_id, title, description, progress_percentage, submitted_by } = progressData;
    
    const [result] = await db.query(
      `INSERT INTO progress_updates (registration_id, title, description, progress_percentage, submitted_by) 
       VALUES (?, ?, ?, ?, ?)`,
      [registration_id, title, description, progress_percentage || 0, submitted_by]
    );
    
    return result.insertId;
  }

  // Get progress updates by registration
  static async findByRegistration(registrationId) {
    const [rows] = await db.query(
      `SELECT p.*, u.full_name as submitted_by_name
       FROM progress_updates p
       LEFT JOIN users u ON p.submitted_by = u.id
       WHERE p.registration_id = ?
       ORDER BY p.submitted_at DESC`,
      [registrationId]
    );
    return rows;
  }

  // Get all progress updates with filters
  static async findAll(filters = {}) {
    let query = `
      SELECT p.*, u.full_name as submitted_by_name,
             r.student_id, s.full_name as student_name,
             t.title as topic_title, t.lecturer_id
      FROM progress_updates p
      LEFT JOIN users u ON p.submitted_by = u.id
      LEFT JOIN topic_registrations r ON p.registration_id = r.id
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

    query += ' ORDER BY p.submitted_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Delete progress update
  static async delete(id) {
    const [result] = await db.query('DELETE FROM progress_updates WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Progress;


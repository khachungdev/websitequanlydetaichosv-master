const db = require('../config/database');

class Registration {
  // Create new registration
  static async create(registrationData) {
    const { student_id, topic_id, period_id, notes } = registrationData;
    
    const [result] = await db.query(
      `INSERT INTO registrations (student_id, topic_id, period_id, notes) 
       VALUES (?, ?, ?, ?)`,
      [student_id, topic_id, period_id, notes]
    );
    
    return result.insertId;
  }

  // Find registration by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT r.*, 
              s.full_name as student_name, s.email as student_email, s.student_id as student_code,
              t.title as topic_title, t.teacher_id as lecturer_id,
              l.full_name as lecturer_name,
              p.name as period_name
       FROM registrations r
       LEFT JOIN users s ON r.student_id = s.id
       LEFT JOIN topics t ON r.topic_id = t.id
       LEFT JOIN users l ON t.teacher_id = l.id
       LEFT JOIN registration_periods p ON r.period_id = p.id
       WHERE r.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Get all registrations with filters
  static async findAll(filters = {}) {
    let query = `
      SELECT r.*, 
             s.full_name as student_name, s.email as student_email, s.student_id as student_code,
             t.title as topic_title, t.teacher_id as lecturer_id,
             l.full_name as lecturer_name,
             p.name as period_name
      FROM registrations r
      LEFT JOIN users s ON r.student_id = s.id
      LEFT JOIN topics t ON r.topic_id = t.id
      LEFT JOIN users l ON t.teacher_id = l.id
      LEFT JOIN registration_periods p ON r.period_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.student_id) {
      query += ' AND r.student_id = ?';
      params.push(filters.student_id);
    }

    if (filters.lecturer_id) {
      query += ' AND t.lecturer_id = ?';
      params.push(filters.lecturer_id);
    }

    if (filters.topic_id) {
      query += ' AND r.topic_id = ?';
      params.push(filters.topic_id);
    }

    if (filters.period_id) {
      query += ' AND r.period_id = ?';
      params.push(filters.period_id);
    }

    if (filters.status) {
      query += ' AND r.status = ?';
      params.push(filters.status);
    }

    query += ' ORDER BY r.created_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Update registration status
  static async updateStatus(id, status, additionalData = {}) {
    const fields = ['status = ?'];
    const params = [status];

    if (status === 'approved') {
      fields.push('approval_date = NOW()');
    }

    if (additionalData.rejection_reason) {
      fields.push('rejection_reason = ?');
      params.push(additionalData.rejection_reason);
    }

    params.push(id);
    const [result] = await db.query(
      `UPDATE registrations SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    return result.affectedRows > 0;
  }

  // Update registration
  static async update(id, data) {
    const fields = [];
    const params = [];

    if (data.notes !== undefined) {
      fields.push('notes = ?');
      params.push(data.notes);
    }

    if (fields.length === 0) return false;

    params.push(id);
    const [result] = await db.query(
      `UPDATE registrations SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    return result.affectedRows > 0;
  }

  // Delete registration
  static async delete(id) {
    const [result] = await db.query('DELETE FROM registrations WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Check if student already registered for period
  static async checkExistingRegistration(studentId, periodId) {
    const [rows] = await db.query(
      'SELECT * FROM registrations WHERE student_id = ? AND period_id = ?',
      [studentId, periodId]
    );
    return rows[0];
  }

  // Get statistics
  static async getStatistics(filters = {}) {
    let query = `
      SELECT 
        COUNT(*) as total_registrations,
        SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) as pending_registrations,
        SUM(CASE WHEN r.status = 'approved' THEN 1 ELSE 0 END) as approved_registrations,
        SUM(CASE WHEN r.status = 'rejected' THEN 1 ELSE 0 END) as rejected_registrations
      FROM registrations r
      LEFT JOIN topics t ON r.topic_id = t.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.teacher_id) {
      query += ' AND t.teacher_id = ?';
      params.push(filters.teacher_id);
    }

    const [stats] = await db.query(query, params);
    return stats[0];
  }
}

module.exports = Registration;


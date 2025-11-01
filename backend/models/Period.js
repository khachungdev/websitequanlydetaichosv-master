const db = require('../config/database');

class Period {
  // Create new period
  static async create(periodData) {
    const { name, description, start_date, end_date, created_by } = periodData;
    
    const [result] = await db.query(
      `INSERT INTO registration_periods (name, description, start_date, end_date, created_by) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, description, start_date, end_date, created_by]
    );
    
    return result.insertId;
  }

  // Find period by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT p.*, u.full_name as created_by_name
       FROM registration_periods p
       LEFT JOIN users u ON p.created_by = u.id
       WHERE p.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Get all periods
  static async findAll(filters = {}) {
    let query = `
      SELECT p.*, u.full_name as created_by_name
      FROM registration_periods p
      LEFT JOIN users u ON p.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.is_active !== undefined) {
      query += ' AND p.is_active = ?';
      params.push(filters.is_active);
    }

    query += ' ORDER BY p.created_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Get active period
  static async getActivePeriod() {
    const [rows] = await db.query(
      `SELECT * FROM registration_periods 
       WHERE is_active = 1 
       AND NOW() BETWEEN start_date AND end_date 
       ORDER BY created_at DESC 
       LIMIT 1`
    );
    return rows[0];
  }

  // Update period
  static async update(id, periodData) {
    const fields = [];
    const params = [];

    const allowedFields = ['name', 'description', 'start_date', 'end_date', 'is_active'];

    allowedFields.forEach(field => {
      if (periodData[field] !== undefined) {
        fields.push(`${field} = ?`);
        params.push(periodData[field]);
      }
    });

    if (fields.length === 0) return false;

    params.push(id);
    const [result] = await db.query(
      `UPDATE registration_periods SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    return result.affectedRows > 0;
  }

  // Delete period
  static async delete(id) {
    const [result] = await db.query('DELETE FROM registration_periods WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Get period statistics
  static async getStatistics(periodId) {
    const [stats] = await db.query(`
      SELECT 
        COUNT(DISTINCT t.id) as total_topics,
        COUNT(DISTINCT r.id) as total_registrations,
        COUNT(DISTINCT CASE WHEN r.status = 'approved' THEN r.id END) as approved_registrations,
        COUNT(DISTINCT r.student_id) as total_students
      FROM registration_periods p
      LEFT JOIN thesis_topics t ON p.id = t.period_id
      LEFT JOIN topic_registrations r ON p.id = r.period_id
      WHERE p.id = ?
    `, [periodId]);
    
    return stats[0];
  }
}

module.exports = Period;


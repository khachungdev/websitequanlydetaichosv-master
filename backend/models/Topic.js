const db = require('../config/database');

class Topic {
  // Create new topic
  static async create(topicData) {
    const { 
      title, description, requirements, max_students, lecturer_id, 
      period_id, company_name, company_address, company_contact, 
      is_internship, status 
    } = topicData;
    
    const [result] = await db.query(
      `INSERT INTO topics 
       (title, description, requirements, max_students, teacher_id, period_id, 
        company_name, company_address, company_contact, is_internship, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, requirements, max_students || 1, lecturer_id, period_id, 
       company_name, company_address, company_contact, is_internship || false, status || 'closed']
    );
    
    return result.insertId;
  }

  // Find topic by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT t.*, u.full_name as lecturer_name, u.email as lecturer_email, 
              p.name as period_name
       FROM topics t
       LEFT JOIN users u ON t.teacher_id = u.id
       LEFT JOIN registration_periods p ON t.period_id = p.id
       WHERE t.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Get all topics with filters
  static async findAll(filters = {}) {
    let query = `
      SELECT t.*, u.full_name as lecturer_name, u.email as lecturer_email,
             p.name as period_name
      FROM topics t
      LEFT JOIN users u ON t.teacher_id = u.id
      LEFT JOIN registration_periods p ON t.period_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.lecturer_id) {
      query += ' AND t.teacher_id = ?';
      params.push(filters.lecturer_id);
    }

    if (filters.period_id) {
      query += ' AND t.period_id = ?';
      params.push(filters.period_id);
    }

    if (filters.status) {
      query += ' AND t.status = ?';
      params.push(filters.status);
    }

    if (filters.is_internship !== undefined) {
      query += ' AND t.is_internship = ?';
      params.push(filters.is_internship);
    }

    if (filters.search) {
      query += ' AND (t.title LIKE ? OR t.description LIKE ? OR t.company_name LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY t.created_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Get available topics (published and not full)
  static async getAvailableTopics(periodId = null) {
    let query = `
      SELECT t.*, u.full_name as lecturer_name, u.email as lecturer_email
      FROM topics t
      LEFT JOIN users u ON t.teacher_id = u.id
      WHERE t.status = 'open' AND t.current_students < t.max_students
    `;
    const params = [];

    if (periodId) {
      query += ' AND t.period_id = ?';
      params.push(periodId);
    }

    query += ' ORDER BY t.created_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Update topic
  static async update(id, topicData) {
    const fields = [];
    const params = [];

    const allowedFields = [
      'title', 'description', 'requirements', 'max_students', 
      'period_id', 'company_name', 'company_address', 'company_contact', 
      'is_internship', 'status', 'current_students'
    ];

    allowedFields.forEach(field => {
      if (topicData[field] !== undefined) {
        fields.push(`${field} = ?`);
        params.push(topicData[field]);
      }
    });

    if (fields.length === 0) return false;

    params.push(id);
    const [result] = await db.query(
      `UPDATE topics SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    return result.affectedRows > 0;
  }

  // Delete topic
  static async delete(id) {
    const [result] = await db.query('DELETE FROM topics WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Increment current students count
  static async incrementStudents(id) {
    const [result] = await db.query(
      'UPDATE topics SET current_students = current_students + 1 WHERE id = ?',
      [id]
    );
    
    // Check if topic is now full
    const topic = await this.findById(id);
    if (topic && topic.current_students >= topic.max_students) {
      await this.update(id, { status: 'completed' });
    }
    
    return result.affectedRows > 0;
  }

  // Decrement current students count
  static async decrementStudents(id) {
    const [result] = await db.query(
      'UPDATE topics SET current_students = GREATEST(current_students - 1, 0) WHERE id = ?',
      [id]
    );
    
    // Update status back to open if was completed
    const topic = await this.findById(id);
    if (topic && topic.status === 'completed' && topic.current_students < topic.max_students) {
      await this.update(id, { status: 'open' });
    }
    
    return result.affectedRows > 0;
  }

  // Get statistics
  static async getStatistics(teacherId = null) {
    let query = `
      SELECT 
        COUNT(*) as total_topics,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published_topics,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_topics,
        SUM(CASE WHEN status = 'full' THEN 1 ELSE 0 END) as full_topics,
        COALESCE(SUM(current_students), 0) as total_registered_students
      FROM topics
    `;
    const params = [];

    if (teacherId) {
      query += ' WHERE teacher_id = ?';
      params.push(teacherId);
    }

    const [stats] = await db.query(query, params);
    return stats[0];
  }
}

module.exports = Topic;


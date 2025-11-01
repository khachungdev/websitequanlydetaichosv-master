const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Create new user
  static async create(userData) {
    const { username, email, password, full_name, role, student_id, phone } = userData;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Convert role if needed
    const dbRole = role === 'lecturer' ? 'teacher' : role;

    const [result] = await db.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, student_id, phone, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [username, email, hashedPassword, full_name, dbRole, student_id, phone, 1]
    );

    return result.insertId;
  }

  // Find user by ID
  static async findById(id) {
    const [rows] = await db.query(
      'SELECT id, username, email, full_name, role, student_id, phone, is_active, created_at FROM users WHERE id = ?',
      [id]
    );

    // Convert role back to frontend format
    if (rows[0] && rows[0].role === 'teacher') {
      rows[0].role = 'lecturer';
    }

    return rows[0];
  }

  // Find user by username
  static async findByUsername(username) {
    const [rows] = await db.query(
      'SELECT id, username, email, password_hash as password, full_name, role, student_id, phone, is_active, created_at FROM users WHERE username = ?',
      [username]
    );

    // Convert role back to frontend format
    if (rows[0] && rows[0].role === 'teacher') {
      rows[0].role = 'lecturer';
    }

    return rows[0];
  }

  // Find user by email
  static async findByEmail(email) {
    const [rows] = await db.query(
      'SELECT id, username, email, password_hash as password, full_name, role, student_id, phone, is_active, created_at FROM users WHERE email = ?',
      [email]
    );

    // Convert role back to frontend format
    if (rows[0] && rows[0].role === 'teacher') {
      rows[0].role = 'lecturer';
    }

    return rows[0];
  }

  // Get all users with filters
  static async findAll(filters = {}) {
    let query = 'SELECT id, username, email, full_name, role, student_id, phone, is_active, created_at FROM users WHERE 1=1';
    const params = [];

    if (filters.role) {
      query += ' AND role = ?';
      params.push(filters.role);
    }

    if (filters.is_active !== undefined) {
      query += ' AND is_active = ?';
      params.push(filters.is_active);
    }

    if (filters.search) {
      query += ' AND (username LIKE ? OR email LIKE ? OR full_name LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Update user
  static async update(id, userData) {
    const fields = [];
    const params = [];

    if (userData.email) {
      fields.push('email = ?');
      params.push(userData.email);
    }
    if (userData.full_name) {
      fields.push('full_name = ?');
      params.push(userData.full_name);
    }
    if (userData.phone) {
      fields.push('phone = ?');
      params.push(userData.phone);
    }
    if (userData.department) {
      fields.push('department = ?');
      params.push(userData.department);
    }
    if (userData.major) {
      fields.push('major = ?');
      params.push(userData.major);
    }
    if (userData.is_active !== undefined) {
      fields.push('is_active = ?');
      params.push(userData.is_active);
    }
    if (userData.password) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      fields.push('password = ?');
      params.push(hashedPassword);
    }

    if (fields.length === 0) return false;

    params.push(id);
    const [result] = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    return result.affectedRows > 0;
  }

  // Delete user
  static async delete(id) {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get statistics
  static async getStatistics() {
    const [stats] = await db.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as total_students,
        SUM(CASE WHEN role = 'lecturer' THEN 1 ELSE 0 END) as total_lecturers,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as total_admins,
        SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active_users
      FROM users
    `);
    return stats[0];
  }
}

module.exports = User;

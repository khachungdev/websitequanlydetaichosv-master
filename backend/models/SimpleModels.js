const db = require('../config/database');

class SimpleModels {
  // User functions
  static async getAllUsers(filters = {}) {
    try {
      let query = 'SELECT id, username, email, full_name, role, student_id, phone, avatar_url as avatar, is_active, created_at FROM users WHERE 1=1';
      const params = [];

      if (filters.role) {
        const dbRole = filters.role === 'lecturer' ? 'teacher' : filters.role;
        query += ' AND role = ?';
        params.push(dbRole);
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
      
      // Convert role back to frontend format
      return rows.map(user => ({
        ...user,
        role: user.role === 'teacher' ? 'lecturer' : user.role
      }));
    } catch (error) {
      console.error('Get users error:', error);
      return [];
    }
  }

  // Topic functions
  static async getAllTopics(filters = {}) {
    try {
      console.log('getAllTopics called with filters:', filters);
      let query = `
        SELECT t.*, u.full_name as lecturer_name, u.email as lecturer_email
        FROM topics t
        LEFT JOIN users u ON t.teacher_id = u.id
        WHERE 1=1
      `;
      const params = [];

      if (filters.teacher_id) {
        query += ' AND t.teacher_id = ?';
        params.push(filters.teacher_id);
        console.log('Adding teacher_id filter:', filters.teacher_id);
      }

      if (filters.status) {
        query += ' AND t.status = ?';
        params.push(filters.status);
      }

      if (filters.search) {
        query += ' AND (t.title LIKE ? OR t.description LIKE ?)';
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm);
      }

      query += ' ORDER BY t.created_at DESC';

      console.log('Final query:', query);
      console.log('Query params:', params);
      const [rows] = await db.query(query, params);
      console.log('Query result count:', rows.length);
      
      return rows.map(topic => ({
        ...topic,
        lecturer_id: topic.teacher_id,
        lecturer_name: topic.lecturer_name,
        is_internship: false,
        period_name: null,
        period_id: null,
        // Map database status to frontend status
        status: topic.status === 'open' ? 'published' : 
                topic.status === 'closed' ? 'draft' : 
                topic.status === 'completed' ? 'full' : topic.status
      }));
    } catch (error) {
      console.error('Get topics error:', error);
      return [];
    }
  }

  // Get available topics for students
  static async getAvailableTopics(params = {}) {
    try {
      console.log('getAvailableTopics called with params:', params);
      
      // Mặc định hiển thị tất cả đề tài, không chỉ status='open'
      let query = `
        SELECT t.*, u.full_name as lecturer_name, u.email as lecturer_email,
               d.name as department_name
        FROM topics t
        LEFT JOIN users u ON t.teacher_id = u.id
        LEFT JOIN departments d ON t.department_id = d.id
        ORDER BY t.created_at DESC
      `;

      const [rows] = await db.query(query);
      console.log(`Found ${rows.length} topics for students`);
      
      return rows.map(topic => ({
        ...topic,
        lecturer_id: topic.teacher_id,
        lecturer_name: topic.lecturer_name,
        // Map database status to frontend status
        status: topic.status === 'open' ? 'published' : 
               topic.status === 'closed' ? 'draft' : 
               topic.status === 'completed' ? 'full' : topic.status
      }));
    } catch (error) {
      console.error('Get available topics error:', error);
      return [];
    }
  }
  
  // Get topic by ID
  static async getTopicById(id) {
    try {
      const query = `
        SELECT t.*, u.full_name as lecturer_name, u.email as lecturer_email, 
               d.name as department_name
        FROM topics t
        LEFT JOIN users u ON t.teacher_id = u.id
        LEFT JOIN departments d ON t.department_id = d.id
        WHERE t.id = ?
      `;

      const [rows] = await db.query(query, [id]);
      return [rows.map(topic => ({
        ...topic,
        lecturer_id: topic.teacher_id,
        lecturer_name: topic.lecturer_name
      })), null];
    } catch (error) {
      console.error('Get topic by ID error:', error);
      return [[], error];
    }
  }

  // Period functions
  static async getAllPeriods() {
    try {
      const query = `
        SELECT p.*, u.full_name as created_by_name
        FROM registration_periods p
        LEFT JOIN users u ON p.created_by = u.id
        ORDER BY p.created_at DESC
      `;
      const [rows] = await db.query(query);
      return rows;
    } catch (error) {
      console.error('Get periods error:', error);
      return [];
    }
  }

  static async getActivePeriod() {
    try {
      const query = `
        SELECT p.*, u.full_name as created_by_name
        FROM registration_periods p
        LEFT JOIN users u ON p.created_by = u.id
        WHERE p.is_active = 1 AND p.start_date <= NOW() AND p.end_date >= NOW()
        LIMIT 1
      `;
      const [rows] = await db.query(query);
      return rows[0];
    } catch (error) {
      console.error('Get active period error:', error);
      return null;
    }
  }

  static async createPeriod(periodData) {
    try {
      const { name, description, start_date, end_date, is_active, created_by } = periodData;
      const [result] = await db.query(
        `INSERT INTO registration_periods (name, description, start_date, end_date, is_active, created_by) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, description || '', start_date, end_date, is_active ? 1 : 0, created_by || null]
      );
      return result.insertId;
    } catch (error) {
      console.error('Create period error:', error);
      throw error;
    }
  }

  static async updatePeriod(id, periodData) {
    try {
      const fields = [];
      const params = [];

      const allowedFields = ['name', 'description', 'start_date', 'end_date', 'is_active'];
      
      allowedFields.forEach(field => {
        if (periodData[field] !== undefined) {
          let value = periodData[field];
          if (field === 'is_active') {
            value = value ? 1 : 0;
          }
          fields.push(`${field} = ?`);
          params.push(value);
        }
      });

      if (fields.length === 0) return false;

      params.push(id);
      const [result] = await db.query(
        `UPDATE registration_periods SET ${fields.join(', ')} WHERE id = ?`,
        params
      );

      return result.affectedRows > 0;
    } catch (error) {
      console.error('Update period error:', error);
      throw error;
    }
  }

  static async deletePeriod(id) {
    try {
      const [result] = await db.query('DELETE FROM registration_periods WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Delete period error:', error);
      throw error;
    }
  }

  // Registration functions - mock since table structure is different
  static async getAllRegistrations(filters = {}) {
    try {
      let query = `
        SELECT r.*, u.full_name as student_name, u.email as student_email, 
               u.student_id as student_code, t.title as topic_title,
               t.teacher_id as lecturer_id, tu.full_name as lecturer_name
        FROM registrations r
        LEFT JOIN users u ON r.student_id = u.id
        LEFT JOIN topics t ON r.topic_id = t.id
        LEFT JOIN users tu ON t.teacher_id = tu.id
        WHERE 1=1
      `;
      const params = [];

      if (filters.id) {
        query += ' AND r.id = ?';
        params.push(filters.id);
      }

      if (filters.student_id) {
        query += ' AND r.student_id = ?';
        params.push(filters.student_id);
      }

      if (filters.teacher_id) {
        query += ' AND t.teacher_id = ?';
        params.push(filters.teacher_id);
      }

      if (filters.status) {
        query += ' AND r.status = ?';
        params.push(filters.status);
      }

      query += ' ORDER BY r.created_at DESC';

      const [rows] = await db.query(query, params);
      return rows.map(reg => ({
        ...reg,
        period_name: 'Đợt đăng ký hiện tại',
        lecturer_id: reg.lecturer_id,
        registration_date: reg.created_at,
        approval_date: reg.updated_at
      }));
    } catch (error) {
      console.error('Get registrations error:', error);
      return [];
    }
  }

  // Create topic
  static async createTopic(topicData) {
    try {
      console.log('Creating topic with data:', topicData);
      
      const { title, description, requirements, teacher_id, max_students, estimated_duration, status, department_id } = topicData;
      
      // Validate required fields
      if (!title) {
        throw new Error('Title is required');
      }
      if (!teacher_id) {
        throw new Error('Teacher ID is required');
      }
      
      // Get a default department_id if not provided
      let finalDepartmentId = department_id;
      if (!finalDepartmentId) {
        try {
          // Lấy department_id đầu tiên từ database
          const [departments] = await db.query('SELECT id FROM departments LIMIT 1');
          if (departments && departments.length > 0) {
            finalDepartmentId = departments[0].id;
            console.log('Using default department_id:', finalDepartmentId);
          } else {
            // Nếu không có department nào, tạo một department mặc định
            const [newDept] = await db.query(
              'INSERT INTO departments (name, code) VALUES (?, ?)',
              ['Default Department', 'DEFAULT']
            );
            finalDepartmentId = newDept.insertId;
            console.log('Created new default department_id:', finalDepartmentId);
          }
        } catch (deptError) {
          console.error('Error getting default department:', deptError);
          throw new Error('Cannot create topic without department_id');
        }
      }
      
      const [result] = await db.query(
        `INSERT INTO topics (
          title, description, requirements, teacher_id, max_students, 
          estimated_duration, status, department_id, current_students
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          title, 
          description || '', 
          requirements || '', 
          teacher_id, 
          max_students || 1, 
          parseInt(estimated_duration) || 30, 
          status || 'closed',
          finalDepartmentId
        ]
      );
      
      console.log('Topic created successfully with ID:', result.insertId);
      return result.insertId;
    } catch (error) {
      console.error('Create topic error:', error);
      console.error('Error details:', error.message);
      throw error;
    }
  }

  // Update topic
  static async updateTopic(id, topicData) {
    try {
      const fields = [];
      const params = [];

      const allowedFields = ['title', 'description', 'requirements', 'max_students', 'estimated_duration', 'status', 'department_id', 'current_students'];
      
      // Xử lý department_id đặc biệt
      if (topicData.department_id === null || topicData.department_id === undefined) {
        try {
          // Lấy department_id đầu tiên từ database
          const [departments] = await db.query('SELECT id FROM departments LIMIT 1');
          if (departments && departments.length > 0) {
            topicData.department_id = departments[0].id;
            console.log('Using default department_id for update:', topicData.department_id);
          }
        } catch (deptError) {
          console.error('Error getting default department for update:', deptError);
          // Không throw error, vẫn tiếp tục update các field khác
        }
      }
      
      allowedFields.forEach(field => {
        if (topicData[field] !== undefined) {
          let value = topicData[field];
          
          // Map frontend status to database status
          if (field === 'status') {
            value = value === 'published' ? 'open' : 
                   value === 'draft' ? 'closed' : 
                   value === 'full' ? 'completed' : value;
          }
          
          fields.push(`${field} = ?`);
          params.push(value);
        }
      });

      if (fields.length === 0) return false;

      params.push(id);
      const [result] = await db.query(
        `UPDATE topics SET ${fields.join(', ')} WHERE id = ?`,
        params
      );

      return result.affectedRows > 0;
    } catch (error) {
      console.error('Update topic error:', error);
      throw error;
    }
  }

  // Delete topic
  static async deleteTopic(id) {
    try {
      const [result] = await db.query('DELETE FROM topics WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Delete topic error:', error);
      throw error;
    }
  }

  // Create registration
  static async createRegistration(regData) {
    try {
      const { student_id, topic_id, notes } = regData;
      
      const [result] = await db.query(
        `INSERT INTO registrations (student_id, topic_id, notes, status) 
         VALUES (?, ?, ?, 'pending')`,
        [student_id, topic_id, notes]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Create registration error:', error);
      throw error;
    }
  }

  // Update registration status
  static async updateRegistrationStatus(id, status, rejection_reason = null) {
    try {
      let query = 'UPDATE registrations SET status = ?';
      const params = [status];

      if (status === 'approved') {
        query += ', approval_date = NOW()';
      } else if (status === 'rejected' && rejection_reason) {
        query += ', rejection_reason = ?';
        params.push(rejection_reason);
      }

      query += ' WHERE id = ?';
      params.push(id);

      const [result] = await db.query(query, params);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Update registration status error:', error);
      throw error;
    }
  }
}

module.exports = SimpleModels;
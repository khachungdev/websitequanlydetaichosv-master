const db = require('../config/database');

class SimpleRegistration {
  // Get statistics
  static async getStatistics(filters = {}) {
    try {
      let query = `
        SELECT 
          COUNT(*) as total_registrations,
          SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) as pending_registrations,
          SUM(CASE WHEN r.status = 'approved' THEN 1 ELSE 0 END) as approved_registrations,
          SUM(CASE WHEN r.status = 'rejected' THEN 1 ELSE 0 END) as rejected_registrations
        FROM registrations r
      `;
      const params = [];
      let hasWhere = false;

      if (filters.teacher_id) {
        query += ' LEFT JOIN topics t ON r.topic_id = t.id WHERE t.teacher_id = ?';
        params.push(filters.teacher_id);
        hasWhere = true;
      }

      const [stats] = await db.query(query, params);
      return stats[0] || {
        total_registrations: 0,
        pending_registrations: 0,
        approved_registrations: 0,
        rejected_registrations: 0
      };
    } catch (error) {
      console.error('Registration statistics error:', error);
      return {
        total_registrations: 0,
        pending_registrations: 0,
        approved_registrations: 0,
        rejected_registrations: 0
      };
    }
  }
}

module.exports = SimpleRegistration;

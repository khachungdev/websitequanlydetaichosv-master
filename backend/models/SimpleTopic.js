const db = require('../config/database');

class SimpleTopic {
  // Get statistics
  static async getStatistics(teacherId = null) {
    try {
      let query = `
        SELECT 
          COUNT(*) as total_topics,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as published_topics,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as draft_topics,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as full_topics,
          COALESCE(SUM(current_students), 0) as total_registered_students
        FROM topics
      `;
      const params = [];

      if (teacherId) {
        query += ' WHERE teacher_id = ?';
        params.push(teacherId);
      }

      const [stats] = await db.query(query, params);
      return stats[0] || {
        total_topics: 0,
        published_topics: 0,
        draft_topics: 0,
        full_topics: 0,
        total_registered_students: 0
      };
    } catch (error) {
      console.error('Topic statistics error:', error);
      return {
        total_topics: 0,
        published_topics: 0,
        draft_topics: 0,
        full_topics: 0,
        total_registered_students: 0
      };
    }
  }
}

module.exports = SimpleTopic;

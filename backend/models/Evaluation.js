const db = require('../config/database');

class Evaluation {
  // Create or update evaluation
  static async createOrUpdate(evaluationData) {
    const { registration_id, lecturer_id, score, feedback } = evaluationData;
    
    // Check if evaluation exists
    const [existing] = await db.query(
      'SELECT id FROM evaluations WHERE registration_id = ? AND lecturer_id = ?',
      [registration_id, lecturer_id]
    );

    if (existing.length > 0) {
      // Update existing
      const [result] = await db.query(
        'UPDATE evaluations SET score = ?, feedback = ?, evaluation_date = NOW() WHERE id = ?',
        [score, feedback, existing[0].id]
      );
      return existing[0].id;
    } else {
      // Create new
      const [result] = await db.query(
        `INSERT INTO evaluations (registration_id, lecturer_id, score, feedback) 
         VALUES (?, ?, ?, ?)`,
        [registration_id, lecturer_id, score, feedback]
      );
      return result.insertId;
    }
  }

  // Get evaluation by registration
  static async findByRegistration(registrationId) {
    const [rows] = await db.query(
      `SELECT e.*, u.full_name as lecturer_name
       FROM evaluations e
       LEFT JOIN users u ON e.lecturer_id = u.id
       WHERE e.registration_id = ?`,
      [registrationId]
    );
    return rows[0];
  }

  // Get all evaluations by lecturer
  static async findByLecturer(lecturerId) {
    const [rows] = await db.query(
      `SELECT e.*, 
              r.student_id, s.full_name as student_name,
              t.title as topic_title
       FROM evaluations e
       LEFT JOIN topic_registrations r ON e.registration_id = r.id
       LEFT JOIN users s ON r.student_id = s.id
       LEFT JOIN thesis_topics t ON r.topic_id = t.id
       WHERE e.lecturer_id = ?
       ORDER BY e.evaluation_date DESC`,
      [lecturerId]
    );
    return rows;
  }

  // Delete evaluation
  static async delete(id) {
    const [result] = await db.query('DELETE FROM evaluations WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Evaluation;


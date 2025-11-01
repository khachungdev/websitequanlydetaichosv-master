const { body, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  next();
};

// User validation rules
const userValidation = {
  register: [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('full_name').trim().notEmpty().withMessage('Full name is required'),
    body('role').isIn(['admin', 'lecturer', 'student']).withMessage('Invalid role')
  ],
  login: [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  update: [
    body('email').optional().isEmail().withMessage('Please provide a valid email'),
    body('full_name').optional().trim().notEmpty().withMessage('Full name cannot be empty')
  ]
};

// Topic validation rules
const topicValidation = {
  create: [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
    body('max_students').optional().isInt({ min: 1 }).withMessage('Max students must be at least 1')
  ]
};

// Registration validation rules
const registrationValidation = {
  create: [
    body('topic_id').isInt().withMessage('Topic ID is required')
  ]
};

module.exports = {
  validate,
  userValidation,
  topicValidation,
  registrationValidation
};


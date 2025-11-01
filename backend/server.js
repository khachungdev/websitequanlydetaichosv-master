const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// CORS configuration
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'https://t5d8m11c-3000.asse.devtunnels.ms',
    /^https:\/\/.*\.asse\.devtunnels\.ms$/
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/topics', require('./routes/simple-topics'));
app.use('/api/registrations', require('./routes/simple-registrations'));
app.use('/api/periods', require('./routes/simple-periods'));
app.use('/api/notifications', require('./routes/simple-notifications'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/evaluations', require('./routes/evaluations'));
app.use('/api/internships', require('./routes/internships'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  🎓 Thesis Management System - Backend Server             ║
║  --------------------------------------------------------  ║
║  Server running on port ${PORT}                             ║
║  Environment: ${process.env.NODE_ENV || 'development'}                              ║
║  --------------------------------------------------------  ║
║  API Endpoints:                                            ║
║  • POST   /api/auth/login                                  ║
║  • POST   /api/auth/register                               ║
║  • GET    /api/auth/me                                     ║
║  • GET    /api/users                                       ║
║  • GET    /api/topics                                      ║
║  • GET    /api/registrations                               ║
║  • GET    /api/periods                                     ║
║  • GET    /api/notifications                               ║
║  • GET    /api/progress                                    ║
║  • GET    /api/reports                                     ║
║  • GET    /api/evaluations                                 ║
╚════════════════════════════════════════════════════════════╝
  `);
});


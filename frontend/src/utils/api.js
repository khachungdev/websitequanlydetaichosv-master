import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json'
  }
});

console.log('API Base URL:', API_URL);

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me')
};

// User APIs
export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getStatistics: () => api.get('/users/statistics')
};

// Topic APIs
export const topicAPI = {
  getAll: (params) => api.get('/topics', { params }),
  getById: (id) => api.get(`/topics/${id}`),
  getAvailable: (params) => api.get('/topics/available', { params }),
  create: (data) => api.post('/topics', data),
  update: (id, data) => api.put(`/topics/${id}`, data),
  delete: (id) => api.delete(`/topics/${id}`),
  getStatistics: (params) => api.get('/topics/statistics', { params })
};

// Registration APIs
export const registrationAPI = {
  getAll: (params) => api.get('/registrations', { params }),
  getById: (id) => api.get(`/registrations/${id}`),
  create: (data) => api.post('/registrations', data),
  updateStatus: (id, data) => api.put(`/registrations/${id}/status`, data),
  approve: (id) => api.put(`/registrations/${id}/approve`),
  reject: (id, reason) => api.put(`/registrations/${id}/reject`, { reason }),
  delete: (id) => api.delete(`/registrations/${id}`),
  getStatistics: (params) => api.get('/registrations/statistics', { params })
};

// Period APIs
export const periodAPI = {
  getAll: (params) => api.get('/periods', { params }),
  getById: (id) => api.get(`/periods/${id}`),
  getActive: () => api.get('/periods/active'),
  create: (data) => api.post('/periods', data),
  update: (id, data) => api.put(`/periods/${id}`, data),
  delete: (id) => api.delete(`/periods/${id}`),
  getStatistics: (id) => api.get(`/periods/${id}/statistics`)
};

// Notification APIs
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  create: (data) => api.post('/notifications', data),
  generateSample: () => api.post('/notifications/generate-sample'),
  delete: (id) => api.delete(`/notifications/${id}`)
};

// Progress APIs
export const progressAPI = {
  getAll: (params) => api.get('/progress', { params }),
  getByRegistration: (registrationId) => api.get(`/progress/registration/${registrationId}`),
  create: (data) => api.post('/progress', data),
  delete: (id) => api.delete(`/progress/${id}`)
};

// Report APIs
export const reportAPI = {
  getAll: (params) => api.get('/reports', { params }),
  getByRegistration: (registrationId) => api.get(`/reports/registration/${registrationId}`),
  upload: (formData) => api.post('/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  download: (id) => api.get(`/reports/download/${id}`, { responseType: 'blob' }),
  delete: (id) => api.delete(`/reports/${id}`)
};

// Evaluation APIs
export const evaluationAPI = {
  getByRegistration: (registrationId) => api.get(`/evaluations/registration/${registrationId}`),
  getByLecturer: () => api.get('/evaluations/lecturer'),
  createOrUpdate: (data) => api.post('/evaluations', data),
  delete: (id) => api.delete(`/evaluations/${id}`)
};

// Internship APIs
export const internshipAPI = {
  getAll: () => api.get('/internships'),
  create: (data) => api.post('/internships', data),
  approve: (id, teacher_id) => api.put(`/internships/${id}/approve`, { teacher_id }),
  reject: (id, teacher_id) => api.put(`/internships/${id}/reject`, { teacher_id }),
  getStatistics: () => api.get('/internships/admin/statistics'),
};


export default api;


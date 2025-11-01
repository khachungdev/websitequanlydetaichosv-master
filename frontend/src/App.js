import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminTopics from './pages/admin/Topics';
import AdminPeriods from './pages/admin/Periods';
import AdminRegistrations from './pages/admin/Registrations';
import AdminStudents from './pages/admin/Students';
import AdminLecturers from './pages/admin/Lecturers';
import LecturerDashboard from './pages/lecturer/Dashboard';
import LecturerTopics from './pages/lecturer/Topics';
import LecturerRegistrations from './pages/lecturer/Registrations';
import StudentDashboard from './pages/student/Dashboard';
import StudentTopics from './pages/student/Topics';
import StudentRegistrations from './pages/student/Registrations';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Internship from './pages/student/Internship';
import InternshipList from './pages/lecturer/InternshipList';
import InternshipStatistics from './pages/admin/InternshipStatistics';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Đang tải...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

// Main App Routes
const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><AdminStudents /></ProtectedRoute>} />
      <Route path="/admin/lecturers" element={<ProtectedRoute allowedRoles={['admin']}><AdminLecturers /></ProtectedRoute>} />
      <Route path="/admin/topics" element={<ProtectedRoute allowedRoles={['admin']}><AdminTopics /></ProtectedRoute>} />
      <Route path="/admin/periods" element={<ProtectedRoute allowedRoles={['admin']}><AdminPeriods /></ProtectedRoute>} />
      <Route path="/admin/registrations" element={<ProtectedRoute allowedRoles={['admin']}><AdminRegistrations /></ProtectedRoute>} />
      <Route path="/admin/internships" element={<ProtectedRoute allowedRoles={['admin']}><InternshipStatistics /></ProtectedRoute>} />

      {/* Lecturer Routes - Support both 'lecturer' and 'teacher' roles */}
      <Route path="/lecturer" element={<ProtectedRoute allowedRoles={['lecturer', 'teacher']}><LecturerDashboard /></ProtectedRoute>} />
      <Route path="/lecturer/topics" element={<ProtectedRoute allowedRoles={['lecturer', 'teacher']}><LecturerTopics /></ProtectedRoute>} />
      <Route path="/lecturer/registrations" element={<ProtectedRoute allowedRoles={['lecturer', 'teacher']}><LecturerRegistrations /></ProtectedRoute>} />

      {/* Student Routes */}
      <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/topics" element={<ProtectedRoute allowedRoles={['student']}><StudentTopics /></ProtectedRoute>} />
      <Route path="/student/registrations" element={<ProtectedRoute allowedRoles={['student']}><StudentRegistrations /></ProtectedRoute>} />
      <Route path="/student/internship" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Internship />
        </ProtectedRoute>
      } />

      {/* Common Routes */}
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

      {/* Lecturer Routes */}
      <Route path="/lecturer/internships" element={
        <ProtectedRoute allowedRoles={['lecturer', 'teacher']}>
          <InternshipList />
        </ProtectedRoute>
      } />

      {/* Default Route - Redirect based on role */}
      <Route path="/" element={
        <ProtectedRoute>
          {user?.role === 'admin' && <Navigate to="/admin" />}
          {(user?.role === 'lecturer' || user?.role === 'teacher') && <Navigate to="/lecturer" />}
          {user?.role === 'student' && <Navigate to="/student" />}
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;


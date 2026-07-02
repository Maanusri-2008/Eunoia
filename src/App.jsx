import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { DataProvider } from './context/DataContext';

import Login from './pages/login';
import Register from './pages/register';
import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import StudentManagement from './pages/admin/StudentManagement';
import CourseManagement from './pages/admin/CourseManagement';
import QuizManagement from './pages/admin/QuizManagement';
import CertificateManagement from './pages/admin/CertificateManagement';
import AdminManagement from './pages/admin/AdminManagement';

import StudentDashboard from './pages/student/StudentDashboard';
import BrowseCourses from './pages/student/BrowseCourses';
import MyCourses from './pages/student/Mycourses';
import CoursePage from './pages/student/CoursePage';
import QuizPage from './pages/student/Quizpage';
import StudentCertificateManagement from './pages/student/CertificateManagement';

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <DataProvider>
          <Routes>
            {/* Authentication */}
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/students" element={<StudentManagement />} />
            <Route path="/admin/courses" element={<CourseManagement />} />
            <Route path="/admin/quizzes" element={<QuizManagement />} />
            <Route path="/admin/certificates" element={<CertificateManagement />} />
            <Route path="/admin/admins" element={<AdminManagement />} />
            
            {/* Student Routes */}
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/courses" element={<BrowseCourses />} />
            <Route path="/student/my-courses" element={<MyCourses />} />
            <Route path="/student/course/:courseId" element={<CoursePage />} />
            
            {/* Quiz Routing Fix */}
            <Route path="/student/quiz/:quizId" element={<QuizPage />} />
            {/* This redirect fixes the "No routes matched" error for /student/quizzes */}
            <Route path="/student/quizzes" element={<Navigate to="/student/quiz/quiz-1" replace />} />
            
            <Route path="/student/certificates" element={<StudentCertificateManagement />} />
          </Routes>
        </DataProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
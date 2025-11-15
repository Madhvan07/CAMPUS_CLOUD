import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import CoursesPage from './pages/CoursesPage';
import AssignmentsPage from './pages/AssignmentsPage';
import MessagesPage from './pages/MessagesPage';
import NotificationsPage from './pages/NotificationsPage';
import SubjectsPage from './pages/SubjectsPage';
import TeacherAssignmentsPage from './pages/TeacherAssignmentsPage';
import TeacherMessagesPage from './pages/TeacherMessagesPage';

import AdminUsersPage from './pages/AdminUsersPage';
import AdminDepartmentsPage from './pages/AdminDepartmentsPage';
import AdminStatsPage from './pages/AdminStatsPage';

import DepartmentsPage from './pages/DepartmentsPage';
import HODStudentsPage from './pages/HODStudentsPage';
import HODTeachersPage from './pages/HODTeachersPage';
import LeaveRequestPage from './pages/LeaveRequestPage';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
        
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/courses" element={
            <ProtectedRoute>
              <Layout>
                <CoursesPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/assignments" element={
            <ProtectedRoute>
              <Layout>
                <AssignmentsPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/messages" element={
            <ProtectedRoute>
              <Layout>
                <MessagesPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/notifications" element={
            <ProtectedRoute>
              <Layout>
                <NotificationsPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/subjects" element={
            <ProtectedRoute>
              <Layout>
                <SubjectsPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/teacher-assignments" element={
            <ProtectedRoute>
              <Layout>
                <TeacherAssignmentsPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/teacher-messages" element={
            <ProtectedRoute>
              <Layout>
                <TeacherMessagesPage />
              </Layout>
            </ProtectedRoute>
          } />
          

          
          <Route path="/users" element={
            <ProtectedRoute>
              <Layout>
                <AdminUsersPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/departments" element={
            <ProtectedRoute>
              <Layout>
                <AdminDepartmentsPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/stats" element={
            <ProtectedRoute>
              <Layout>
                <AdminStatsPage />
              </Layout>
            </ProtectedRoute>
          } />
          

          
          <Route path="/hod-departments" element={
            <ProtectedRoute>
              <Layout>
                <DepartmentsPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/students" element={
            <ProtectedRoute>
              <Layout>
                <HODStudentsPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/teachers" element={
            <ProtectedRoute>
              <Layout>
                <HODTeachersPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/leave-requests" element={
            <ProtectedRoute>
              <Layout>
                <LeaveRequestPage />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;

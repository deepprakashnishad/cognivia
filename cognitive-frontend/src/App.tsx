/**
 * App Component - Root Application
 * 
 * Sets up routing, theme provider, and global layouts
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LoginPage } from './pages/Auth/Login';
import { RegisterPage } from './pages/Auth/Register';
import { Logout } from './pages/Auth/Logout';
import StudentDashboard from './pages/Student/Dashboard';
import StudentTopics from './pages/Student/Topics';
import TopicDetail from './pages/Student/TopicDetail';
import Questions from './pages/Student/Questions';
import QuestionDetail from './pages/Student/QuestionDetail';
import { STUDENT_ROUTES } from './constants/routes';
import { PUBLIC_ROUTES } from './constants/routes';

// Admin imports
import { AdminLayout } from './components/admin';
import {
  AdminDashboard,
  LearningPathIndex,
  LearningPathBuilder,
  Placement,
  Student,
  StudentView,
  StudentEdit,
  Topics,
  SubTopicManagement,
  QuestionManagement,
  Reports,
} from './pages/Admin';
import LearningPathView from './pages/Admin/LearningPathView';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path={PUBLIC_ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={PUBLIC_ROUTES.REGISTER} element={<RegisterPage />} />
          <Route path="/logout" element={<Logout />} />
          
          {/* Student Routes */}
          <Route path={STUDENT_ROUTES.DASHBOARD} element={<StudentDashboard />} />
          <Route path={STUDENT_ROUTES.TOPICS} element={<StudentTopics />} />
          <Route path="/student/topics/:id" element={<TopicDetail />} />
          <Route path={STUDENT_ROUTES.QUESTIONS} element={<Questions />} />
          <Route path="/student/questions/:id" element={<QuestionDetail />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="learning-path">
              <Route index element={<LearningPathIndex />} />
              <Route path="builder" element={<LearningPathBuilder />} />
              <Route path="view/:id" element={<LearningPathView />} />
              <Route path="edit/:id" element={<LearningPathBuilder />} />
            </Route>
            <Route path="placement" element={<Placement />} />
            <Route path="student">
              <Route index element={<Student />} />
              <Route path="view/:id" element={<StudentView />} />
              <Route path="edit/:id" element={<StudentEdit />} />
            </Route>
            <Route path="topics" element={<Topics />} />
            <Route path="sub-topics" element={<SubTopicManagement />} />
            <Route path="questions" element={<QuestionManagement />} />
            <Route path="reports" element={<Reports />} />
          </Route>
          
          {/* Redirect root to login for now */}
          <Route path={PUBLIC_ROUTES.HOME} element={<Navigate to={PUBLIC_ROUTES.LOGIN} replace />} />
          {/* 404 - Not Found */}
          <Route path="*" element={
            <div className="min-h-screen bg-background flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
                <p className="text-xl text-secondary mb-6">Page not found</p>
                <a href={PUBLIC_ROUTES.LOGIN} className="link">
                  Go back to login
                </a>
              </div>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

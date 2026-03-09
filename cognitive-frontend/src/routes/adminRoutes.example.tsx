/**
 * Example Admin Routes Configuration
 * 
 * Copy this to your main App.tsx or create a separate routes file
 * Adjust paths and imports according to your project structure
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import Admin Layout
import { AdminLayout } from '../components/admin';

// Import Admin Pages
import {
  AdminDashboard,
  LearningPathIndex,
  LearningPathBuilder,
  Placement,
  Student,
  Reports,
} from '../pages/Admin';

/**
 * Admin Routes Component
 * 
 * All admin routes are nested under /admin with AdminLayout as the wrapper
 */
export const AdminRoutes: React.FC = () => {
  return (
    <Route path="/admin" element={<AdminLayout />}>
      {/* Dashboard - Home Page */}
      <Route index element={<AdminDashboard />} />
      
      {/* Learning Path Routes */}
      <Route path="learning-path">
        <Route index element={<LearningPathIndex />} />
        <Route path="builder" element={<LearningPathBuilder />} />
      </Route>
      
      {/* Placement Management */}
      <Route path="placement" element={<Placement />} />
      
      {/* Student Management */}
      <Route path="student" element={<Student />} />
      
      {/* Reports & Analytics */}
      <Route path="reports" element={<Reports />} />
    </Route>
  );
};

/**
 * Complete App Example with Admin Routes
 * 
 * This shows how to integrate admin routes with your existing routes
 */
export const AppRoutesExample: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      
      {/* Auth Routes */}
      <Route path="/auth">
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>
      
      {/* Student Routes */}
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<StudentDashboard />} />
        <Route path="topics" element={<TopicsPage />} />
        <Route path="practice" element={<PracticePage />} />
      </Route>
      
      {/* Admin Routes - Protected */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="learning-path">
          <Route index element={<LearningPathIndex />} />
          <Route path="builder" element={<LearningPathBuilder />} />
        </Route>
        <Route path="placement" element={<Placement />} />
        <Route path="student" element={<Student />} />
        <Route path="reports" element={<Reports />} />
      </Route>
      
      {/* Redirects */}
      <Route path="/admin/home" element={<Navigate to="/admin" replace />} />
      
      {/* 404 Not Found */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

/**
 * With Authentication Protection
 * 
 * Wrap admin routes with authentication check
 */
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'educator' | 'student';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole 
}) => {
  // Get user from your auth context/state management
  const user = useAuth(); // Replace with your auth hook
  
  // Check if user is logged in
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }
  
  // Check if user has required role
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return <>{children}</>;
};

// Usage with protection:
export const ProtectedAdminRoutes: React.FC = () => {
  return (
    <Route 
      path="/admin" 
      element={
        <ProtectedRoute requiredRole="admin">
          <AdminLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<AdminDashboard />} />
      {/* ...other routes */}
    </Route>
  );
};

// Placeholder components (replace with your actual imports)
const LandingPage = () => <div>Landing</div>;
const AboutPage = () => <div>About</div>;
const LoginPage = () => <div>Login</div>;
const RegisterPage = () => <div>Register</div>;
const StudentLayout = () => <div>Student Layout</div>;
const StudentDashboard = () => <div>Student Dashboard</div>;
const TopicsPage = () => <div>Topics</div>;
const PracticePage = () => <div>Practice</div>;
const NotFoundPage = () => <div>404 Not Found</div>;
const useAuth = () => ({ role: 'admin' }); // Replace with real auth hook

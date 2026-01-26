/**
 * App Component - Root Application
 * 
 * Sets up routing, theme provider, and global layouts
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LoginPage } from './pages/Auth/Login';
import { PUBLIC_ROUTES } from './constants/routes';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path={PUBLIC_ROUTES.LOGIN} element={<LoginPage />} />
          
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

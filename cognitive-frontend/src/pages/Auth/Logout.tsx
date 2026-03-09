/**
 * Logout Component
 * 
 * Handles user logout and redirects to login page
 */

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../services/authService';
import { PUBLIC_ROUTES } from '../../constants/routes';

export const Logout: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const performLogout = async () => {
      try {
        // Call logout service (clears tokens and calls backend)
        await logout();
      } catch (error) {
        console.error('Logout error:', error);
      } finally {
        // Always redirect to login page, even if API call fails
        navigate(PUBLIC_ROUTES.LOGIN, { replace: true });
      }
    };

    performLogout();
  }, [navigate]);

  // Show a loading indicator while logging out
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-lg text-gray-700">Logging out...</p>
      </div>
    </div>
  );
};

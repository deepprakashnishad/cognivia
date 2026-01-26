/**
 * Theme Context & Provider
 * 
 * Manages light/dark theme state and provides theme toggle functionality
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/config';
import type { ThemeMode } from '../types/common.types';

interface ThemeContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * Get initial theme from localStorage or system preference
 */
const getInitialTheme = (): ThemeMode => {
  // Check localStorage first
  const storedTheme = localStorage.getItem(STORAGE_KEYS.THEME) as ThemeMode | null;
  if (storedTheme) {
    return storedTheme;
  }
  
  // Check system preference
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  
  // Default to light
  return 'light';
};

/**
 * Theme Provider Component
 */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  
  /**
   * Apply theme to document
   */
  useEffect(() => {
    const root = document.documentElement;
    
    // Remove both classes first
    root.classList.remove('light', 'dark');
    
    // Add current theme class
    root.classList.add(theme);
    
    // Store in localStorage
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);
  
  /**
   * Toggle between light and dark
   */
  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };
  
  /**
   * Set specific theme
   */
  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };
  
  const value = {
    theme,
    toggleTheme,
    setTheme,
  };
  
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

/**
 * Hook to use theme context
 */
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  
  return context;
};

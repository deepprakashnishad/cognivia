/**
 * EmptyState Component
 * 
 * Reusable component to display when no data is available
 * Supports custom icons, messages, and actions
 */

import React from 'react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionLink?: string;
  onAction?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  actionLink,
  onAction,
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'p-6',
    md: 'p-12',
    lg: 'p-16',
  };

  const iconSizes = {
    sm: 'h-16 w-16',
    md: 'h-24 w-24',
    lg: 'h-32 w-32',
  };

  const defaultIcon = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`${iconSizes[size]} text-gray-500`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
      />
    </svg>
  );

  const renderAction = () => {
    if (!actionLabel) return null;

    const buttonClasses = `
      inline-flex items-center gap-2 
      bg-blue-600 hover:bg-blue-700 
      text-white px-6 py-3 rounded-lg 
      font-semibold transition-colors
    `;

    if (actionLink) {
      return (
        <Link to={actionLink} className={buttonClasses}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          {actionLabel}
        </Link>
      );
    }

    if (onAction) {
      return (
        <button onClick={onAction} className={buttonClasses}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          {actionLabel}
        </button>
      );
    }

    return null;
  };

  return (
    <div className={`bg-white rounded-xl shadow-md text-center ${sizeClasses[size]}`}>
      <div className="mx-auto mb-4">{icon || defaultIcon}</div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-gray-700 mb-6 max-w-md mx-auto">{description}</p>
      )}
      {renderAction()}
    </div>
  );
};

export default EmptyState;

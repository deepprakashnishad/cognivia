/**
 * Card Component
 * 
 * Reusable card container with hover effects
 */

import React from 'react';

export interface CardProps {
  /**
   * Card title
   */
  title?: string;
  
  /**
   * Card subtitle/description
   */
  description?: string;
  
  /**
   * Card content
   */
  children: React.ReactNode;
  
  /**
   * Card footer content
   */
  footer?: React.ReactNode;
  
  /**
   * Enable hover effect
   */
  hoverable?: boolean;
  
  /**
   * Make card clickable
   */
  onClick?: () => void;
  
  /**
   * Additional CSS classes
   */
  className?: string;
  
  /**
   * No padding (for custom layouts)
   */
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  children,
  footer,
  hoverable = false,
  onClick,
  className = '',
  noPadding = false,
}) => {
  // Base card classes
  const baseClasses = 'card transition-theme';
  
  // Hover classes
  const hoverClasses = hoverable || onClick
    ? 'cursor-pointer hover:shadow-theme-lg hover:scale-[1.02]'
    : '';
  
  // Padding classes
  const paddingClasses = noPadding ? 'p-0' : '';
  
  // Combine all classes
  const cardClasses = `
    ${baseClasses}
    ${hoverClasses}
    ${paddingClasses}
    ${className}
  `.trim().replace(/\s+/g, ' ');
  
  return (
    <div
      className={cardClasses}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyPress={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick();
        }
      } : undefined}
    >
      {/* Header */}
      {(title || description) && (
        <div className={`${noPadding ? 'p-6 pb-4' : 'mb-4'}`}>
          {title && (
            <h3 className="text-xl font-semibold text-primary mb-1">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm text-secondary">
              {description}
            </p>
          )}
        </div>
      )}
      
      {/* Content */}
      <div className={`${noPadding && (title || description) ? 'px-6' : ''}`}>
        {children}
      </div>
      
      {/* Footer */}
      {footer && (
        <div className={`${noPadding ? 'p-6 pt-4' : 'mt-4 pt-4'} border-t border-default`}>
          {footer}
        </div>
      )}
    </div>
  );
};

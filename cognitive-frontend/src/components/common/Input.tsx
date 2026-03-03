/**
 * Input Component
 * 
 * Reusable input field with label, error, and helper text
 */

import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /**
   * Input label
   */
  label?: string;
  
  /**
   * Error message
   */
  error?: string;
  
  /**
   * Helper text (shown below input)
   */
  helperText?: string;
  
  /**
   * Icon to display before input
   */
  leftIcon?: React.ReactNode;
  
  /**
   * Icon to display after input
   */
  rightIcon?: React.ReactNode;
  
  /**
   * Full width input
   */
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  id,
  ...props
}, ref) => {
  // Generate ID if not provided
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  
  // Base input classes
  const baseClasses = 'input transition-theme';
  
  // Error state classes
  const errorClasses = error
    ? 'border-error-500 focus:border-error-500 focus:ring-error-200'
    : 'border-default focus:border-primary focus:ring-primary-200';
  
  // Width class
  const widthClass = fullWidth ? 'w-full' : '';
  
  // Padding classes based on icons
  // Use larger padding to prevent text overlap with icons
  const paddingClasses = `
    ${leftIcon ? 'pl-12' : 'pl-3'}
    ${rightIcon ? 'pr-12' : 'pr-3'}
  `;
  
  // Combine all classes
  const inputClasses = `
    ${baseClasses}
    ${errorClasses}
    ${widthClass}
    ${paddingClasses}
    ${className}
  `.trim().replace(/\s+/g, ' ');
  
  return (
    <div className={`${fullWidth ? 'w-full' : ''}`}>
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-primary mb-1"
        >
          {label}
        </label>
      )}
      
      {/* Input Container */}
      <div className="relative">
        {/* Left Icon */}
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-tertiary">
            {leftIcon}
          </div>
        )}
        
        {/* Input */}
        <input
          ref={ref}
          id={inputId}
          className={inputClasses}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={
            error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          {...props}
        />
        
        {/* Right Icon */}
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-tertiary">
            {rightIcon}
          </div>
        )}
      </div>
      
      {/* Error Message */}
      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-1 text-sm text-error-600 dark:text-error-400"
        >
          {error}
        </p>
      )}
      
      {/* Helper Text */}
      {!error && helperText && (
        <p
          id={`${inputId}-helper`}
          className="mt-1 text-sm text-tertiary"
        >
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

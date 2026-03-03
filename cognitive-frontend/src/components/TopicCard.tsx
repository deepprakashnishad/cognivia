import React from 'react';
import { Link } from 'react-router-dom';

export interface TopicCardProps {
  id: string;
  name: string;
  slug?: string;
  description: string;
  domain?: string[];
  gradeRange?: {
    min: number;
    max: number;
  };
  difficultyRange?: {
    min: number;
    max: number;
  };
  icon?: string;
  color?: string;
  questionsCount?: number;
  variant?: 'full' | 'compact'; // full = Topics page, compact = Dashboard
}

const TopicCard: React.FC<TopicCardProps> = ({
  id,
  name,
  description,
  domain = [],
  gradeRange,
  difficultyRange,
  icon,
  color,
  questionsCount,
  variant = 'full',
}) => {
  if (variant === 'compact') {
    // Compact variant for Dashboard
    return (
      <div className="border border-border rounded-lg p-4 hover:shadow-md hover:border-primary transition-all">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-primary">
            {name}
          </h3>
        </div>
        <p className="text-sm text-secondary mb-3 line-clamp-2">{description}</p>
        <div className="flex items-center text-sm text-tertiary mb-4">
          <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
            />
          </svg>
          <span>{questionsCount || 0} questions</span>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          <Link
            to={`/student/topics/${id}`}
            className="flex-1 btn-primary text-center text-sm py-2"
          >
            View Details
          </Link>
          <Link
            to={`/student/questions/generate?topicId=${id}`}
            className="flex-1 btn-secondary text-center text-sm py-2"
          >
            Start Practice
          </Link>
        </div>
      </div>
    );
  }

  // Full variant for Topics page
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow p-6">
      {/* Topic Icon & Title */}
      <div className="flex items-start gap-4 mb-4">
        <div 
          className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
          style={{ backgroundColor: `${color}20`, color: color }}
        >
          {icon || '🧠'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-primary mb-1">
            {name}
          </h3>
          {domain && domain.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {domain.map(d => (
                <span 
                  key={d}
                  className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-secondary"
                >
                  {d}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-secondary mb-4 line-clamp-3">
        {description}
      </p>

      {/* Meta Info */}
      {(gradeRange || difficultyRange) && (
        <div className="flex items-center justify-between text-xs text-secondary mb-4">
          <div className="flex items-center gap-4">
            {gradeRange && (
              <span>📚 Grade {gradeRange.min}-{gradeRange.max}</span>
            )}
            {difficultyRange && (
              <span>⚡ Lvl {difficultyRange.min}-{difficultyRange.max}</span>
            )}
          </div>
        </div>
      )}

      {/* Questions Count */}
      {questionsCount !== undefined && (
        <div className="text-sm text-secondary mb-4">
          {questionsCount} questions available
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Link
          to={`/student/topics/${id}`}
          className="flex-1 btn-primary text-center text-sm py-2"
        >
          View Details
        </Link>
        <Link
          to={`/student/questions/generate?topicId=${id}`}
          className="flex-1 btn-secondary text-center text-sm py-2"
        >
          Start Practice
        </Link>
      </div>
    </div>
  );
};

export default TopicCard;

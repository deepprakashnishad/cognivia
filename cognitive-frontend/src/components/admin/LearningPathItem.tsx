/**
 * LearningPathItem Component
 * 
 * Sortable topic item in the learning path builder
 */

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Topic } from '../../types/learningPath.types';

interface LearningPathItemProps {
  topic: Topic;
  index: number;
  onRemove: (topicId: string) => void;
}

const LearningPathItem: React.FC<LearningPathItemProps> = ({ topic, index, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: topic.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        bg-white rounded-lg border-2 border-gray-300 p-4 mb-3 
        hover:border-blue-400 hover:shadow-md transition-all
        ${isDragging ? 'shadow-xl z-50' : ''}
      `}
    >
      <div className="flex items-center gap-3">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="flex-shrink-0 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 8h16M4 16h16"
            />
          </svg>
        </div>

        {/* Index Number */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-sm">
          {index + 1}
        </div>

        {/* Topic Info */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {topic.icon && <span className="text-lg">{topic.icon}</span>}
            <h3 className="font-semibold text-gray-900">{topic.name}</h3>
          </div>
          {(topic.domain || topic.gradeRange) ? (
            <div className="flex gap-2 flex-wrap">
              {Array.isArray(topic.domain) ? (
                topic.domain.slice(0, 2).map((d, idx) => (
                  <span key={idx} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                    {d}
                  </span>
                ))
              ) : topic.domain ? (
                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  {topic.domain}
                </span>
              ) : null}
              {topic.gradeRange && (
                <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                  Grades {topic.gradeRange.min}-{topic.gradeRange.max}
                </span>
              )}
            </div>
          ) : null}
        </div>

        {/* Remove Button */}
        <button
          onClick={() => onRemove(topic.id)}
          className="flex-shrink-0 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          title="Remove from path"
        >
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default LearningPathItem;

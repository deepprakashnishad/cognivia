/**
 * TopicLibraryItem Component
 * 
 * Draggable topic card in the topic library panel
 */

import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Topic } from '../../types/learningPath.types';

interface TopicLibraryItemProps {
  topic: Topic;
  isInPath: boolean;
}

const TopicLibraryItem: React.FC<TopicLibraryItemProps> = ({ topic, isInPath }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `library-${topic.id}`,
    data: { topic },
    disabled: isInPath,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 9999 : 'auto',
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        bg-white rounded-lg border-2 p-4 mb-3 transition-all
        ${isInPath 
          ? 'opacity-40 cursor-not-allowed border-gray-200' 
          : 'cursor-grab active:cursor-grabbing hover:border-blue-400 hover:shadow-md border-gray-300'
        }
        ${isDragging ? 'shadow-xl' : ''}
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {topic.icon && <span className="text-xl">{topic.icon}</span>}
            <h3 className="font-semibold text-gray-900">{topic.name}</h3>
          </div>
          {(topic.domain || topic.gradeRange) ? (
            <div className="flex gap-2 mb-2 flex-wrap">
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
          {topic.description && (
            <p className="text-sm text-gray-600 line-clamp-2">{topic.description}</p>
          )}
        </div>
        {isInPath && (
          <div className="ml-2">
            <span className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded">
              ✓ Added
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicLibraryItem;

/**
 * SkillMatrixSubTopicList Component
 * 
 * Displays sub-topics for a skill matrix with drag-and-drop reordering capability
 */

import React, { useState, useEffect, useRef } from 'react';
import type { SubTopic } from '../../types/subtopic.types';
import { updateSkillMatrix } from '../../services/topicService';

interface SkillMatrixSubTopicListProps {
  skillMatrixId?: string;
  topicId: string;
  grade: string;
  subTopics: SubTopic[];
  onUpdate?: () => void;
}

export const SkillMatrixSubTopicList: React.FC<SkillMatrixSubTopicListProps> = ({
  skillMatrixId,
  topicId,
  grade,
  subTopics,
  onUpdate,
}) => {
  const [orderedSubTopics, setOrderedSubTopics] = useState<SubTopic[]>(subTopics);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const dragItemRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOrderedSubTopics(subTopics);
    setHasChanges(false);
  }, [subTopics]);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === index) return;

    const newSubTopics = [...orderedSubTopics];
    const draggedItem = newSubTopics[draggedIndex];
    
    // Remove from old position
    newSubTopics.splice(draggedIndex, 1);
    // Insert at new position
    newSubTopics.splice(index, 0, draggedItem);
    
    setOrderedSubTopics(newSubTopics);
    setDraggedIndex(index);
    setHasChanges(true);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSaveOrder = async () => {
    if (!skillMatrixId) return;

    setIsSaving(true);
    try {
      // Convert SubTopic objects to slugs for API
      const subTopicSlugs = orderedSubTopics.map(st => st.slug);
      
      await updateSkillMatrix(topicId, grade, {
        subTopics: subTopicSlugs as any,
      });
      
      setHasChanges(false);
      
      // Notify parent to reload data
      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Failed to update sub-topic order:', error);
      alert('Failed to save sub-topic order. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelChanges = () => {
    setOrderedSubTopics(subTopics);
    setHasChanges(false);
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'basic':
        return 'bg-green-100 text-green-700';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700';
      case 'advanced':
        return 'bg-orange-100 text-orange-700';
      case 'expert':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // If no sub-topics, show empty state
  if (orderedSubTopics.length === 0) {
    return (
      <div className="px-5 pb-5 bg-gray-50">
        <div className="pt-3 text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <p className="text-gray-600 font-medium mb-1">No Sub-Topics</p>
          <p className="text-sm text-gray-500">
            Click the purple checklist button to add sub-topics to this skill matrix
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 pb-5 bg-gray-50">
      {/* Action buttons - shown when changes detected and skill matrix is saved */}
      {hasChanges && skillMatrixId && (
        <div className="pt-3 pb-2 flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 mb-3">
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-medium text-blue-800">
              Sub-topic order has been modified
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCancelChanges}
              disabled={isSaving}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveOrder}
              disabled={isSaving}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Save Order
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Drag and drop hint */}
      <div className="pt-3 pb-2">
        <p className="text-xs text-gray-500 flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
            />
          </svg>
          Drag and drop to reorder sub-topics
        </p>
      </div>

      {/* Sub-topics list */}
      <div className="space-y-2">
        {orderedSubTopics.map((subTopic, idx) => (
          <div
            key={subTopic.id}
            draggable
            onDragStart={() => handleDragStart(idx)}
            onDragOver={(e) => handleDragOver(e, idx)}
            onDragEnd={handleDragEnd}
            ref={draggedIndex === idx ? dragItemRef : null}
            className={`bg-white rounded p-3 border border-gray-200 cursor-move transition-all ${
              draggedIndex === idx ? 'opacity-50 scale-105' : 'hover:border-blue-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between mb-1">
              <div className="flex items-center gap-2">
                {/* Drag handle */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-gray-400"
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
                {/* Order number */}
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 rounded-full w-6 h-6 flex items-center justify-center">
                  {idx + 1}
                </span>
                <h5 className="font-medium text-gray-900">{subTopic.name}</h5>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded ${getComplexityColor(subTopic.complexity)}`}>
                {subTopic.complexity}
              </span>
            </div>
            <p className="text-sm text-gray-700 mb-2 ml-13">{subTopic.description}</p>
            {subTopic.keywords && subTopic.keywords.length > 0 && (
              <div className="flex flex-wrap gap-1 ml-13">
                {subTopic.keywords.map((keyword, kidx) => (
                  <span
                    key={kidx}
                    className="text-xs bg-gray-50 border border-gray-200 text-gray-700 px-2 py-0.5 rounded"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

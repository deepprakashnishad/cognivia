/**
 * SubTopicSelectorModal Component
 * 
 * Modal for searching and selecting sub-topics
 * Emits selected sub-topics on OK, closes on Cancel
 */

import React, { useState, useEffect } from 'react';
import { SubTopicList } from './SubTopicList';
import type { SubTopic } from '../../types/subtopic.types';

interface SubTopicSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedSubTopics: SubTopic[]) => void;
  initialSelection?: SubTopic[];
  title?: string;
  confirmButtonText?: string;
  multiSelect?: boolean;
}

export const SubTopicSelectorModal: React.FC<SubTopicSelectorModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialSelection = [],
  title = 'Select Sub-Topics',
  confirmButtonText = 'OK',
  multiSelect = true,
}) => {
  const [selectedSubTopics, setSelectedSubTopics] = useState<SubTopic[]>(initialSelection);

  useEffect(() => {
    if (isOpen) {
      setSelectedSubTopics(initialSelection);
    }
  }, [isOpen, initialSelection]);

  const handleSelectionChange = (subTopics: SubTopic[]) => {
    if (multiSelect) {
      setSelectedSubTopics(subTopics);
    } else {
      // Single select - only keep the last selected
      setSelectedSubTopics(subTopics.slice(-1));
    }
  };

  const handleConfirm = () => {
    onConfirm(selectedSubTopics);
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {multiSelect 
                ? 'Search and select sub-topics, then click OK to confirm'
                : 'Search and select a sub-topic, then click OK to confirm'
              }
            </p>
          </div>
          <button
            onClick={handleCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <SubTopicList
            mode="selection"
            selectedSubTopics={selectedSubTopics}
            onSelectionChange={handleSelectionChange}
          />
        </div>

        {/* Modal Footer */}
        <div className="border-t border-gray-200 p-6 flex items-center justify-between bg-gray-50">
          <div className="text-sm text-gray-700">
            {selectedSubTopics.length > 0 ? (
              <>
                <span className="font-semibold text-blue-600">{selectedSubTopics.length}</span> sub-topic(s) selected
              </>
            ) : (
              <span className="text-gray-500">No sub-topics selected</span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={selectedSubTopics.length === 0}
            >
              {confirmButtonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

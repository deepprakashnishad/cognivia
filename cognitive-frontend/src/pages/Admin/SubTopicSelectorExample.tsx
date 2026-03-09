/**
 * Example Usage of SubTopicSelectorModal
 * 
 * This file demonstrates how to use the SubTopicSelectorModal component
 * to select sub-topics and handle the selection.
 */

import React, { useState } from 'react';
import { SubTopicSelectorModal } from '../../components/admin/SubTopicSelectorModal';
import type { SubTopic } from '../../types/subtopic.types';

export const SubTopicSelectorExample: React.FC = () => {
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [selectedSubTopics, setSelectedSubTopics] = useState<SubTopic[]>([]);

  const handleOpenSelector = () => {
    setIsSelectorOpen(true);
  };

  const handleConfirmSelection = (subTopics: SubTopic[]) => {
    setSelectedSubTopics(subTopics);
    console.log('Selected sub-topics:', subTopics);
    // Here you can do whatever you need with the selected sub-topics
    // For example: update a form, send to API, etc.
  };

  const handleCloseSelector = () => {
    setIsSelectorOpen(false);
  };

  const handleRemoveSubTopic = (id: string) => {
    setSelectedSubTopics(prev => prev.filter(st => st.id !== id));
  };

  const getComplexityBadge = (complexity: string) => {
    const styles = {
      basic: 'bg-green-100 text-green-700',
      intermediate: 'bg-yellow-100 text-yellow-700',
      advanced: 'bg-orange-100 text-orange-700',
      expert: 'bg-red-100 text-red-700',
    };
    return styles[complexity as keyof typeof styles] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          SubTopic Selector Example
        </h1>
        
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            How to Use
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Click the "Select Sub-Topics" button below</li>
            <li>Search and filter sub-topics in the modal</li>
            <li>Click checkboxes to select sub-topics</li>
            <li>Click "OK" to confirm selection (Cancel to close without changes)</li>
            <li>Selected sub-topics will appear below</li>
          </ol>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Selected Sub-Topics ({selectedSubTopics.length})
            </h2>
            <button
              onClick={handleOpenSelector}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Select Sub-Topics
            </button>
          </div>

          {selectedSubTopics.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No sub-topics selected</h3>
              <p className="mt-1 text-sm text-gray-500">
                Click the button above to select sub-topics
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedSubTopics.map((subTopic) => (
                <div
                  key={subTopic.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{subTopic.name}</h3>
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded ${getComplexityBadge(
                            subTopic.complexity
                          )}`}
                        >
                          {subTopic.complexity}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{subTopic.description}</p>
                      {subTopic.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {subTopic.keywords.map((keyword, idx) => (
                            <span
                              key={idx}
                              className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveSubTopic(subTopic.id)}
                      className="ml-4 p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Remove"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Code Example:</h3>
          <pre className="text-xs text-blue-900 overflow-x-auto">
{`import { SubTopicSelectorModal } from './components/admin';
import type { SubTopic } from './types/subtopic.types';

const [isOpen, setIsOpen] = useState(false);
const [selected, setSelected] = useState<SubTopic[]>([]);

<SubTopicSelectorModal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  onConfirm={(subTopics) => {
    setSelected(subTopics);
    // Do something with selected sub-topics
  }}
  initialSelection={selected}
  title="Select Sub-Topics"
  confirmButtonText="OK"
  multiSelect={true}
/>`}
          </pre>
        </div>
      </div>

      {/* SubTopic Selector Modal */}
      <SubTopicSelectorModal
        isOpen={isSelectorOpen}
        onClose={handleCloseSelector}
        onConfirm={handleConfirmSelection}
        initialSelection={selectedSubTopics}
        title="Select Sub-Topics"
        confirmButtonText="OK"
        multiSelect={true}
      />
    </div>
  );
};

/**
 * TopicSelectorComponent
 * 
 * Modal component for selecting topics to add to a learning path
 * Features:
 * - Searchable topic list
 * - Click to select/unselect topics
 * - Visual feedback for selected items
 * - Add button to confirm selection
 */

import React, { useState, useEffect } from 'react';
import type { Topic } from '../../types/learningPath.types';

interface TopicSelectorComponentProps {
  isOpen: boolean;
  onClose: () => void;
  topics: Topic[];
  existingTopicIds: string[];
  onAddTopics: (topics: Topic[]) => void;
}

const TopicSelectorComponent: React.FC<TopicSelectorComponentProps> = ({
  isOpen,
  onClose,
  topics,
  existingTopicIds,
  onAddTopics,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [filteredTopics, setFilteredTopics] = useState<Topic[]>(topics);

  // Reset selection when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedTopics(new Set());
      setSearchQuery('');
    }
  }, [isOpen]);

  // Filter topics based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredTopics(topics);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = topics.filter((topic) => {
        const nameMatch = topic.name?.toLowerCase().includes(query);
        const descMatch = topic.description?.toLowerCase().includes(query);
        
        const domainMatch = Array.isArray(topic.domain)
          ? topic.domain.some(d => d.toLowerCase().includes(query))
          : topic.domain?.toLowerCase().includes(query);
        
        const tagMatch = topic.tags?.some((t: string) => t.toLowerCase().includes(query));
        const slugMatch = topic.slug?.toLowerCase().includes(query);
        
        return nameMatch || descMatch || domainMatch || tagMatch || slugMatch;
      });
      setFilteredTopics(filtered);
    }
  }, [searchQuery, topics]);

  const handleToggleSelect = (topicId: string) => {
    const newSelected = new Set(selectedTopics);
    if (newSelected.has(topicId)) {
      newSelected.delete(topicId);
    } else {
      newSelected.add(topicId);
    }
    setSelectedTopics(newSelected);
  };

  const handleAddTopics = () => {
    const topicsToAdd = topics.filter(t => selectedTopics.has(t.id));
    onAddTopics(topicsToAdd);
    onClose();
  };

  const isTopicInPath = (topicId: string) => existingTopicIds.includes(topicId);
  const isTopicSelected = (topicId: string) => selectedTopics.has(topicId);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-500/10 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Select Topics</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search Bar */}
          <input
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            autoFocus
          />

          {/* Selection Counter */}
          {selectedTopics.size > 0 && (
            <div className="mt-3 text-sm text-blue-600">
              {selectedTopics.size} topic{selectedTopics.size !== 1 ? 's' : ''} selected
            </div>
          )}
        </div>

        {/* Topic List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredTopics.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No topics found
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTopics.map((topic) => {
                const alreadyInPath = isTopicInPath(topic.id);
                const selected = isTopicSelected(topic.id);
                
                return (
                  <div
                    key={topic.id}
                    onClick={() => !alreadyInPath && handleToggleSelect(topic.id)}
                    className={`
                      p-4 rounded-lg border-2 transition-all cursor-pointer
                      ${alreadyInPath 
                        ? 'bg-gray-100 border-gray-300 opacity-50 cursor-not-allowed' 
                        : selected
                          ? 'bg-blue-50 border-blue-500 shadow-md'
                          : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        {/* Checkbox */}
                        <div className={`
                          w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0
                          ${alreadyInPath
                            ? 'bg-gray-300 border-gray-400'
                            : selected 
                              ? 'bg-blue-500 border-blue-500' 
                              : 'border-gray-300'
                          }
                        `}>
                          {selected && !alreadyInPath && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                          {alreadyInPath && (
                            <span className="text-gray-500 text-xs font-bold">✓</span>
                          )}
                        </div>

                        {/* Topic Icon */}
                        {topic.icon && (
                          <span className="text-2xl flex-shrink-0">{topic.icon}</span>
                        )}

                        {/* Topic Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {topic.name}
                            {alreadyInPath && (
                              <span className="ml-2 text-xs font-normal text-gray-500">
                                (Already in path)
                              </span>
                            )}
                          </h3>
                          
                          {topic.description && (
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                              {topic.description}
                            </p>
                          )}

                          <div className="flex gap-2 flex-wrap">
                            {/* Domain Tags */}
                            {topic.domain && (
                              Array.isArray(topic.domain) ? (
                                topic.domain.map((d, idx) => (
                                  <span key={idx} className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                                    {d}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                                  {topic.domain}
                                </span>
                              )
                            )}

                            {/* Grade Range */}
                            {topic.gradeRange && (
                              <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                                Grade {topic.gradeRange.min}-{topic.gradeRange.max}
                              </span>
                            )}

                            {/* Difficulty */}
                            {topic.difficultyRange && (
                              <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded">
                                Difficulty {topic.difficultyRange.min}-{topic.difficultyRange.max}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleAddTopics}
            disabled={selectedTopics.size === 0}
            className={`
              flex-1 px-6 py-3 rounded-lg font-semibold text-white transition-all
              ${selectedTopics.size === 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
              }
            `}
          >
            Add {selectedTopics.size > 0 ? `${selectedTopics.size} ` : ''}Topic{selectedTopics.size !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopicSelectorComponent;

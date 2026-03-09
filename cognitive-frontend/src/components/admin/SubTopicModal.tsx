/**
 * SubTopicModal Component
 * 
 * Modal for creating, editing, and viewing sub-topics
 */

import React, { useState, useEffect } from 'react';
import type {
  SubTopic,
  CreateSubTopicData,
  UpdateSubTopicData,
} from '../../types/subtopic.types';

interface SubTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  subTopic?: SubTopic | null;
  onSave: (data: CreateSubTopicData | UpdateSubTopicData) => Promise<void>;
}

const COMPLEXITY_OPTIONS = [
  { value: 'basic', label: 'Basic', color: 'bg-green-100 text-green-700' },
  { value: 'intermediate', label: 'Intermediate', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'advanced', label: 'Advanced', color: 'bg-orange-100 text-orange-700' },
  { value: 'expert', label: 'Expert', color: 'bg-red-100 text-red-700' },
] as const;

export const SubTopicModal: React.FC<SubTopicModalProps> = ({
  isOpen,
  onClose,
  mode,
  subTopic,
  onSave,
}) => {
  const [formData, setFormData] = useState<CreateSubTopicData & { isActive?: boolean }>({
    name: '',
    description: '',
    complexity: 'basic',
    keywords: [],
    prerequisites: [],
    estimatedHours: 0,
    learningOutcomes: [],
    examples: [],
    commonMisconceptions: [],
    resources: [],
    metadata: {},
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Array field inputs (comma-separated)
  const [keywordsInput, setKeywordsInput] = useState('');
  const [prerequisitesInput, setPrerequisitesInput] = useState('');
  const [learningOutcomesInput, setLearningOutcomesInput] = useState('');
  const [examplesInput, setExamplesInput] = useState('');
  const [misconceptionsInput, setMisconceptionsInput] = useState('');
  const [resourcesInput, setResourcesInput] = useState('');

  const isViewMode = mode === 'view';
  const isEditMode = mode === 'edit';
  const isCreateMode = mode === 'create';

  useEffect(() => {
    if (subTopic && (isEditMode || isViewMode)) {
      setFormData({
        name: subTopic.name,
        description: subTopic.description,
        complexity: subTopic.complexity,
        keywords: subTopic.keywords || [],
        prerequisites: subTopic.prerequisites || [],
        estimatedHours: subTopic.estimatedHours || 0,
        learningOutcomes: subTopic.learningOutcomes || [],
        examples: subTopic.examples || [],
        commonMisconceptions: subTopic.commonMisconceptions || [],
        resources: subTopic.resources || [],
        metadata: subTopic.metadata || {},
        isActive: subTopic.isActive,
      });
      setKeywordsInput(subTopic.keywords?.join(', ') || '');
      setPrerequisitesInput(subTopic.prerequisites?.join(', ') || '');
      setLearningOutcomesInput(subTopic.learningOutcomes?.join('\n') || '');
      setExamplesInput(subTopic.examples?.join('\n') || '');
      setMisconceptionsInput(subTopic.commonMisconceptions?.join('\n') || '');
      setResourcesInput(subTopic.resources?.join('\n') || '');
    } else if (isCreateMode) {
      setFormData({
        name: '',
        description: '',
        complexity: 'basic',
        keywords: [],
        prerequisites: [],
        estimatedHours: 0,
        learningOutcomes: [],
        examples: [],
        commonMisconceptions: [],
        resources: [],
        metadata: {},
      });
      setKeywordsInput('');
      setPrerequisitesInput('');
      setLearningOutcomesInput('');
      setExamplesInput('');
      setMisconceptionsInput('');
      setResourcesInput('');
    }
  }, [subTopic, mode, isEditMode, isViewMode, isCreateMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    setLoading(true);
    setError(null);

    try {
      // Parse array inputs
      const data = {
        ...formData,
        keywords: keywordsInput.split(',').map((k) => k.trim()).filter(Boolean),
        prerequisites: prerequisitesInput.split(',').map((p) => p.trim()).filter(Boolean),
        learningOutcomes: learningOutcomesInput.split('\n').map((o) => o.trim()).filter(Boolean),
        examples: examplesInput.split('\n').map((e) => e.trim()).filter(Boolean),
        commonMisconceptions: misconceptionsInput.split('\n').map((m) => m.trim()).filter(Boolean),
        resources: resourcesInput.split('\n').map((r) => r.trim()).filter(Boolean),
      };

      await onSave(data);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save sub-topic');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError(null);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-blue-500/10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="border-b border-gray-200 p-6 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {isCreateMode && '✨ Create New Sub-Topic'}
              {isEditMode && '✏️ Edit Sub-Topic'}
              {isViewMode && '👁️ View Sub-Topic'}
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              disabled={loading}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Sub-Topic Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                placeholder="e.g., Linear Equations, Quadratic Functions"
                required
                disabled={isViewMode}
              />
            </div>

            {/* Complexity */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Complexity Level *
              </label>
              <div className="grid grid-cols-2 gap-2">
                {COMPLEXITY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => !isViewMode && setFormData({ ...formData, complexity: option.value })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      formData.complexity === option.value
                        ? option.color + ' ring-2 ring-offset-2 ring-blue-500'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    } ${isViewMode ? 'cursor-default' : 'cursor-pointer'}`}
                    disabled={isViewMode}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Estimated Hours */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Estimated Hours
              </label>
              <input
                type="number"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
                min="0"
                step="0.5"
                disabled={isViewMode}
              />
            </div>

            {/* Active Status (Edit mode only) */}
            {isEditMode && (
              <div className="flex items-center">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">Active</span>
                </label>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              rows={3}
              placeholder="Describe what students should learn in this sub-topic"
              required
              disabled={isViewMode}
            />
          </div>

          {/* Keywords */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Keywords (comma-separated)
            </label>
            <input
              type="text"
              value={keywordsInput}
              onChange={(e) => setKeywordsInput(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              placeholder="e.g., equation, variable, solving"
              disabled={isViewMode}
            />
          </div>

          {/* Prerequisites */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Prerequisites (comma-separated slugs)
            </label>
            <input
              type="text"
              value={prerequisitesInput}
              onChange={(e) => setPrerequisitesInput(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              placeholder="e.g., basic-algebra, simple-equations"
              disabled={isViewMode}
            />
            <p className="text-xs text-gray-500 mt-1">Enter slugs of sub-topics that are prerequisites</p>
          </div>

          {/* Learning Outcomes */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Learning Outcomes (one per line)
            </label>
            <textarea
              value={learningOutcomesInput}
              onChange={(e) => setLearningOutcomesInput(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              rows={4}
              placeholder="Enter learning outcomes, one per line"
              disabled={isViewMode}
            />
          </div>

          {/* Examples */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Examples (one per line)
            </label>
            <textarea
              value={examplesInput}
              onChange={(e) => setExamplesInput(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              rows={3}
              placeholder="Enter example problems or applications, one per line"
              disabled={isViewMode}
            />
          </div>

          {/* Common Misconceptions */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Common Misconceptions (one per line)
            </label>
            <textarea
              value={misconceptionsInput}
              onChange={(e) => setMisconceptionsInput(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              rows={3}
              placeholder="Enter common misconceptions, one per line"
              disabled={isViewMode}
            />
          </div>

          {/* Resources */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Resources (one per line)
            </label>
            <textarea
              value={resourcesInput}
              onChange={(e) => setResourcesInput(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50"
              rows={3}
              placeholder="Enter resource links, books, videos, etc., one per line"
              disabled={isViewMode}
            />
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
              disabled={loading}
            >
              {isViewMode ? 'Close' : 'Cancel'}
            </button>
            {!isViewMode && (
              <button
                type="submit"
                className="px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                disabled={loading}
              >
                {loading && (
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {isCreateMode ? 'Create Sub-Topic' : 'Save Changes'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

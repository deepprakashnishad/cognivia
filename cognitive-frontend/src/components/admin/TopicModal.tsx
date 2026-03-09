/**
 * TopicModal Component
 * 
 * Modal for creating, editing, and viewing topics
 */

import React, { useState, useEffect } from 'react';
import TagAutocomplete, { type Tag } from '../TagAutocomplete';
import type { Topic, CreateTopicData, UpdateTopicData } from '../../services/topicService';

interface TopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  topic?: Topic | null;
  onSave: (data: CreateTopicData | UpdateTopicData) => Promise<void>;
}

const DOMAIN_OPTIONS = [
  { value: 'Math', label: 'Mathematics' },
  { value: 'CS', label: 'Computer Science' },
  { value: 'General', label: 'General Reasoning' },
  { value: 'Mixed', label: 'Mixed/Cross-domain' },
];

const GRADES = [
  { order: 1, code: 'GRADE_1', stage: 'SCHOOL', age: '5-7' },
  { order: 2, code: 'GRADE_2', stage: 'SCHOOL', age: '6-8' },
  { order: 3, code: 'GRADE_3', stage: 'SCHOOL', age: '7-9' },
  { order: 4, code: 'GRADE_4', stage: 'SCHOOL', age: '8-10' },
  { order: 5, code: 'GRADE_5', stage: 'SCHOOL', age: '9-11' },
  { order: 6, code: 'GRADE_6', stage: 'SCHOOL', age: '10-12' },
  { order: 7, code: 'GRADE_7', stage: 'SCHOOL', age: '11-13' },
  { order: 8, code: 'GRADE_8', stage: 'SCHOOL', age: '12-14' },
  { order: 9, code: 'GRADE_9', stage: 'SCHOOL', age: '13-15' },
  { order: 10, code: 'GRADE_10', stage: 'SCHOOL', age: '14-16' },
  { order: 11, code: 'GRADE_11', stage: 'SCHOOL', age: '16-17' },
  { order: 12, code: 'GRADE_12', stage: 'SCHOOL', age: '17-18' },
  { order: 13, code: 'UNDERGRAD_YEAR_1', stage: 'UNDERGRAD', age: '18-20' },
  { order: 14, code: 'UNDERGRAD_YEAR_2', stage: 'UNDERGRAD', age: '19-21' },
  { order: 15, code: 'UNDERGRAD_YEAR_3', stage: 'UNDERGRAD', age: '20-22' },
  { order: 16, code: 'UNDERGRAD_YEAR_4', stage: 'UNDERGRAD', age: '21-23' },
  { order: 17, code: 'POSTGRAD_YEAR_1', stage: 'POSTGRAD', age: '22-25' },
  { order: 18, code: 'POSTGRAD_YEAR_2', stage: 'POSTGRAD', age: '23-26' },
  { order: 19, code: 'EARLY_PROFESSIONAL', stage: 'PROFESSIONAL', age: '24-28' },
  { order: 20, code: 'MID_PROFESSIONAL', stage: 'PROFESSIONAL', age: '28-35' },
  { order: 21, code: 'SENIOR_PROFESSIONAL', stage: 'PROFESSIONAL', age: '35+' },
];

export const TopicModal: React.FC<TopicModalProps> = ({
  isOpen,
  onClose,
  mode,
  topic,
  onSave,
}) => {
  const [formData, setFormData] = useState<CreateTopicData & { isActive?: boolean }>({
    name: '',
    description: '',
    domain: [],
    grades: [],
    tags: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isViewMode = mode === 'view';
  const isEditMode = mode === 'edit';
  const isCreateMode = mode === 'create';

  useEffect(() => {
    if (topic && (isEditMode || isViewMode)) {
      setFormData({
        name: topic.name,
        description: topic.description,
        domain: topic.domain,
        grades: topic.grades || [],
        difficultyRange: topic.difficultyRange,
        gradeRange: topic.gradeRange,
        tags: topic.tags || [],
        iconUrl: topic.iconUrl,
        colorCode: topic.colorCode,
        isActive: topic.isActive,
      });
    } else if (isCreateMode) {
      setFormData({
        name: '',
        description: '',
        domain: [],
        grades: [],
        tags: [],
      });
    }
  }, [topic, mode, isEditMode, isViewMode, isCreateMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    setLoading(true);
    setError(null);

    try {
      await onSave(formData);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save topic');
    } finally {
      setLoading(false);
    }
  };

  const handleDomainToggle = (domain: string) => {
    if (isViewMode) return;
    
    setFormData((prev) => ({
      ...prev,
      domain: prev.domain.includes(domain)
        ? prev.domain.filter((d) => d !== domain)
        : [...prev.domain, domain],
    }));
  };

  const handleGradeToggle = (gradeCode: string) => {
    if (isViewMode) return;
    
    setFormData((prev) => ({
      ...prev,
      grades: prev.grades?.includes(gradeCode)
        ? prev.grades.filter((g) => g !== gradeCode)
        : [...(prev.grades || []), gradeCode],
    }));
  };

  const handleTagsChange = (tagsString: string) => {
    const tags = tagsString.split(',').map((t) => t.trim()).filter(Boolean);
    setFormData((prev) => ({ ...prev, tags }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-blue-500/10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {isCreateMode && 'Create New Topic'}
              {isEditMode && 'Edit Topic'}
              {isViewMode && 'Topic Details'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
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
                  d="M6 18L18 6M6 6l12 12"
                />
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

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Topic Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={isViewMode}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="e.g., Logical Reasoning, System Design"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={isViewMode}
              required
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="Describe what kinds of problems fall under this topic..."
            />
          </div>

          {/* Domain */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Domain(s) *
            </label>
            <TagAutocomplete
              category="domain"
              value={formData.domain.map(d => ({
                id: d,
                name: d,
                category: 'domain'
              }))}
              onChange={(tags) => setFormData({ ...formData, domain: tags.map(t => t.name) })}
              placeholder="Select or create domains..."
              disabled={isViewMode}
              className="w-full"
            />
          </div>

          {/* Applicable Grades */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Applicable Grades (Optional)
            </label>
            <p className="text-xs text-gray-600 mb-3">
              Select the grades for which this topic is applicable. Leave empty for all grades.
            </p>
            <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-lg p-3 bg-gray-50">
              {/* School Grades */}
              <div className="mb-4">
                <div className="text-xs font-semibold text-gray-700 mb-2 px-2 py-1 bg-blue-100 rounded">
                  SCHOOL (Grades 1-12)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {GRADES.filter(g => g.stage === 'SCHOOL').map((grade) => (
                    <label
                      key={grade.code}
                      className={`flex items-center gap-2 p-2 border rounded cursor-pointer transition-all text-xs ${
                        formData.grades?.includes(grade.code)
                          ? 'bg-blue-50 border-blue-500'
                          : 'bg-white border-gray-300 hover:border-blue-300'
                      } ${isViewMode ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.grades?.includes(grade.code) || false}
                        onChange={() => handleGradeToggle(grade.code)}
                        disabled={isViewMode}
                        className="w-3 h-3 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="font-medium">{grade.code.replace('GRADE_', 'Grade ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Undergraduate */}
              <div className="mb-4">
                <div className="text-xs font-semibold text-gray-700 mb-2 px-2 py-1 bg-green-100 rounded">
                  UNDERGRADUATE
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {GRADES.filter(g => g.stage === 'UNDERGRAD').map((grade) => (
                    <label
                      key={grade.code}
                      className={`flex items-center gap-2 p-2 border rounded cursor-pointer transition-all text-xs ${
                        formData.grades?.includes(grade.code)
                          ? 'bg-green-50 border-green-500'
                          : 'bg-white border-gray-300 hover:border-green-300'
                      } ${isViewMode ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.grades?.includes(grade.code) || false}
                        onChange={() => handleGradeToggle(grade.code)}
                        disabled={isViewMode}
                        className="w-3 h-3 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <span className="font-medium">{grade.code.replace('UNDERGRAD_YEAR_', 'Year ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Postgraduate */}
              <div className="mb-4">
                <div className="text-xs font-semibold text-gray-700 mb-2 px-2 py-1 bg-purple-100 rounded">
                  POSTGRADUATE
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {GRADES.filter(g => g.stage === 'POSTGRAD').map((grade) => (
                    <label
                      key={grade.code}
                      className={`flex items-center gap-2 p-2 border rounded cursor-pointer transition-all text-xs ${
                        formData.grades?.includes(grade.code)
                          ? 'bg-purple-50 border-purple-500'
                          : 'bg-white border-gray-300 hover:border-purple-300'
                      } ${isViewMode ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.grades?.includes(grade.code) || false}
                        onChange={() => handleGradeToggle(grade.code)}
                        disabled={isViewMode}
                        className="w-3 h-3 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                      />
                      <span className="font-medium">{grade.code.replace('POSTGRAD_YEAR_', 'Year ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Professional */}
              <div>
                <div className="text-xs font-semibold text-gray-700 mb-2 px-2 py-1 bg-orange-100 rounded">
                  PROFESSIONAL
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {GRADES.filter(g => g.stage === 'PROFESSIONAL').map((grade) => (
                    <label
                      key={grade.code}
                      className={`flex items-center gap-2 p-2 border rounded cursor-pointer transition-all text-xs ${
                        formData.grades?.includes(grade.code)
                          ? 'bg-orange-50 border-orange-500'
                          : 'bg-white border-gray-300 hover:border-orange-300'
                      } ${isViewMode ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.grades?.includes(grade.code) || false}
                        onChange={() => handleGradeToggle(grade.code)}
                        disabled={isViewMode}
                        className="w-3 h-3 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                      />
                      <span className="font-medium">{grade.code.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            {formData.grades && formData.grades.length > 0 && (
              <div className="mt-2 text-xs text-gray-600">
                Selected: {formData.grades.length} grade{formData.grades.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={formData.tags?.join(', ') || ''}
              onChange={(e) => handleTagsChange(e.target.value)}
              disabled={isViewMode}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="e.g., logic, reasoning, problem-solving"
            />
          </div>

          {/* Active Status Toggle - Edit mode only */}
          {isEditMode && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">Topic Status</span>
                  <p className="text-xs text-gray-600 mt-1">
                    Inactive topics are hidden but data is preserved. Use this instead of deletion for topics with skill matrices.
                  </p>
                </div>
                <div className="relative inline-block w-12 h-6 ml-4">
                  <input
                    type="checkbox"
                    checked={formData.isActive !== false}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-12 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                </div>
              </label>
              <div className="mt-2 text-xs">
                <span className={`font-semibold ${formData.isActive !== false ? 'text-green-600' : 'text-gray-600'}`}>
                  {formData.isActive !== false ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          )}

          {/* Optional Fields - Collapsed in create mode */}
          {(isEditMode || isViewMode) && (
            <>
              {/* Color Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color Code
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.colorCode || '#3B82F6'}
                    onChange={(e) => setFormData({ ...formData, colorCode: e.target.value })}
                    disabled={isViewMode}
                    className="w-16 h-10 border border-gray-300 rounded cursor-pointer disabled:cursor-not-allowed"
                  />
                  <input
                    type="text"
                    value={formData.colorCode || ''}
                    onChange={(e) => setFormData({ ...formData, colorCode: e.target.value })}
                    disabled={isViewMode}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="#3B82F6"
                  />
                </div>
              </div>

              {/* Icon URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Icon URL
                </label>
                <input
                  type="url"
                  value={formData.iconUrl || ''}
                  onChange={(e) => setFormData({ ...formData, iconUrl: e.target.value })}
                  disabled={isViewMode}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  placeholder="https://example.com/icon.svg"
                />
              </div>
            </>
          )}

          {/* View Mode - Additional Info */}
          {isViewMode && topic && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-800">Status:</span>
                <span
                  className={`font-medium ${
                    topic.isActive ? 'text-green-600' : 'text-gray-600'
                  }`}
                >
                  {topic.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-800">Slug:</span>
                <span className="font-mono text-gray-900">{topic.slug}</span>
              </div>
              {topic.createdAt && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-800">Created:</span>
                  <span className="text-gray-900">
                    {new Date(topic.createdAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {isViewMode ? 'Close' : 'Cancel'}
            </button>
            {!isViewMode && (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : isCreateMode ? 'Create Topic' : 'Save Changes'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

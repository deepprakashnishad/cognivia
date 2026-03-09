/**
 * SkillMatrixModal Component
 * 
 * Modal for creating and editing skill matrix entries
 */

import React, { useState, useEffect } from 'react';
import type { SkillMatrix, CreateSkillMatrixData, UpdateSkillMatrixData } from '../../services/topicService';
import { generateSkillMatrix, regenerateSkillMatrix } from '../../services/topicService';
import { SubTopicSelectorModal } from './SubTopicSelectorModal';
import { SkillMatrixSubTopicList } from './SkillMatrixSubTopicList';
import type { SubTopic } from '../../types/subtopic.types';

interface SkillMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  skillMatrix?: SkillMatrix | null;
  topicId: string;
  topicName: string;
  topicSlug: string;
  onSave: (data: CreateSkillMatrixData | UpdateSkillMatrixData) => Promise<void>;
}

const GRADES = [
  { order: 1, code: 'GRADE_1', stage: 'SCHOOL', age: '5-7', displayName: 'Grade 1' },
  { order: 2, code: 'GRADE_2', stage: 'SCHOOL', age: '6-8', displayName: 'Grade 2' },
  { order: 3, code: 'GRADE_3', stage: 'SCHOOL', age: '7-9', displayName: 'Grade 3' },
  { order: 4, code: 'GRADE_4', stage: 'SCHOOL', age: '8-10', displayName: 'Grade 4' },
  { order: 5, code: 'GRADE_5', stage: 'SCHOOL', age: '9-11', displayName: 'Grade 5' },
  { order: 6, code: 'GRADE_6', stage: 'SCHOOL', age: '10-12', displayName: 'Grade 6' },
  { order: 7, code: 'GRADE_7', stage: 'SCHOOL', age: '11-13', displayName: 'Grade 7' },
  { order: 8, code: 'GRADE_8', stage: 'SCHOOL', age: '12-14', displayName: 'Grade 8' },
  { order: 9, code: 'GRADE_9', stage: 'SCHOOL', age: '13-15', displayName: 'Grade 9' },
  { order: 10, code: 'GRADE_10', stage: 'SCHOOL', age: '14-16', displayName: 'Grade 10' },
  { order: 11, code: 'GRADE_11', stage: 'SCHOOL', age: '16-17', displayName: 'Grade 11' },
  { order: 12, code: 'GRADE_12', stage: 'SCHOOL', age: '17-18', displayName: 'Grade 12' },
  { order: 13, code: 'UNDERGRAD_YEAR_1', stage: 'UNDERGRAD', age: '18-20', displayName: 'Undergraduate Year 1' },
  { order: 14, code: 'UNDERGRAD_YEAR_2', stage: 'UNDERGRAD', age: '19-21', displayName: 'Undergraduate Year 2' },
  { order: 15, code: 'UNDERGRAD_YEAR_3', stage: 'UNDERGRAD', age: '20-22', displayName: 'Undergraduate Year 3' },
  { order: 16, code: 'UNDERGRAD_YEAR_4', stage: 'UNDERGRAD', age: '21-23', displayName: 'Undergraduate Year 4' },
  { order: 17, code: 'POSTGRAD_YEAR_1', stage: 'POSTGRAD', age: '22-25', displayName: 'Postgraduate Year 1' },
  { order: 18, code: 'POSTGRAD_YEAR_2', stage: 'POSTGRAD', age: '23-26', displayName: 'Postgraduate Year 2' },
  { order: 19, code: 'EARLY_PROFESSIONAL', stage: 'PROFESSIONAL', age: '24-28', displayName: 'Early Professional' },
  { order: 20, code: 'MID_PROFESSIONAL', stage: 'PROFESSIONAL', age: '28-35', displayName: 'Mid-Level Professional' },
  { order: 21, code: 'SENIOR_PROFESSIONAL', stage: 'PROFESSIONAL', age: '35+', displayName: 'Senior Professional' },
];

export const SkillMatrixModal: React.FC<SkillMatrixModalProps> = ({
  isOpen,
  onClose,
  mode,
  skillMatrix,
  topicId,
  topicName,
  topicSlug,
  onSave,
}) => {
  // Internal state stores full SubTopic objects for display
  const [selectedSubTopics, setSelectedSubTopics] = useState<SubTopic[]>([]);
  const [formData, setFormData] = useState<CreateSkillMatrixData & { isActive?: boolean }>({
    grade: '',
    gradeOrder: 1,
    stage: 'SCHOOL',
    board: '',
    subTopics: [],
    learningObjectives: [],
    prerequisites: [],
    difficultyRange: { min: 1, max: 105 },
    boards: [],
    estimatedHours: 0,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [],
    commonMisconceptions: [],
  });

  const [subTopicSelectorOpen, setSubTopicSelectorOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isViewMode = mode === 'view';
  const isEditMode = mode === 'edit';
  const isCreateMode = mode === 'create';

  useEffect(() => {
    if (skillMatrix && (isEditMode || isViewMode)) {
      // When loaded from API, subTopics are already populated with full objects
      const subTopicsArray = Array.isArray(skillMatrix.subTopics) ? skillMatrix.subTopics : [];
      setSelectedSubTopics(subTopicsArray as SubTopic[]);
      setFormData({
        grade: skillMatrix.grade,
        gradeOrder: skillMatrix.gradeOrder,
        stage: skillMatrix.stage,
        board: skillMatrix.board || '',
        subTopics: subTopicsArray,
        learningObjectives: skillMatrix.learningOutcomes || [],
        prerequisites: [],
        difficultyRange: { min: 1, max: 105 },
        boards: [],
        estimatedHours: 0,
        bloomLevels: ['understand', 'apply'],
        realWorldApplications: [],
        commonMisconceptions: [],
        isActive: skillMatrix.isActive,
      });
    } else if (isCreateMode) {
      setSelectedSubTopics([]);
      setFormData({
        grade: '',
        gradeOrder: 1,
        stage: 'SCHOOL',
        board: '',
        subTopics: [],
        learningObjectives: [],
        prerequisites: [],
        difficultyRange: { min: 1, max: 105 },
        boards: [],
        estimatedHours: 0,
        bloomLevels: ['understand', 'apply'],
        realWorldApplications: [],
        commonMisconceptions: [],
      });
    }
  }, [skillMatrix, mode, isEditMode, isViewMode, isCreateMode]);

  const handleGradeChange = (gradeCode: string) => {
    const grade = GRADES.find(g => g.code === gradeCode);
    if (grade) {
      setFormData(prev => ({
        ...prev,
        grade: grade.code,
        gradeOrder: grade.order,
        stage: grade.stage as 'SCHOOL' | 'UNDERGRAD' | 'POSTGRAD' | 'PROFESSIONAL',
      }));
    }
  };

  const handleOpenSubTopicSelector = () => {
    setSubTopicSelectorOpen(true);
  };

  const handleSubTopicSelection = (selected: SubTopic[]) => {
    setSelectedSubTopics(selected);
    setSubTopicSelectorOpen(false);
  };

  const handleGenerateCurriculum = async () => {
    if (!formData.grade) {
      setError('Please select a grade before generating curriculum');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isCreateMode) {
        // For create mode, call generate API with topicSlug and grades
        await generateSkillMatrix(topicSlug, [formData.grade]);
      } else if (isEditMode && skillMatrix?.id) {
        // For edit mode, call regenerate API with skillMatrixId
        await regenerateSkillMatrix(skillMatrix.id);
      }
      
      // Show success and close - parent will refresh the data
      alert('Curriculum generated successfully! The page will refresh.');
      window.location.reload();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate curriculum');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    if (!formData.grade) {
      setError('Grade is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Convert SubTopic objects to slugs for API
      const subTopicSlugs = selectedSubTopics.map(st => st.slug);
      await onSave({
        ...formData,
        subTopics: subTopicSlugs as any,
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save skill matrix');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-blue-500/10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="border-b border-gray-200 px-6 py-4 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {isCreateMode && 'Create Skill Matrix Entry'}
                {isEditMode && 'Edit Skill Matrix Entry'}
                {isViewMode && 'Skill Matrix Details'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Topic: <span className="font-medium text-gray-900">{topicName}</span>
              </p>
            </div>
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

          {/* Grade Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Grade Level *
            </label>
            <select
              value={formData.grade}
              onChange={(e) => handleGradeChange(e.target.value)}
              disabled={isViewMode || isEditMode}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">Select a grade...</option>
              {GRADES.map((grade) => (
                <option key={grade.code} value={grade.code}>
                  {grade.displayName} ({grade.stage}) - Ages {grade.age}
                </option>
              ))}
            </select>
            {isEditMode && (
              <p className="text-xs text-gray-600 mt-1">
                Grade cannot be changed after creation. Create a new entry for a different grade.
              </p>
            )}
          </div>

          {/* Board (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Board (Optional)
            </label>
            <input
              type="text"
              value={formData.board}
              onChange={(e) => setFormData({ ...formData, board: e.target.value })}
              disabled={isViewMode}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="e.g., CBSE, ICSE, IB, STATE"
            />
            <p className="text-xs text-gray-600 mt-1">
              Leave empty for universal application across all boards
            </p>
          </div>

          {/* Sub-Topics Section */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Sub-Topics & Skills</h3>

            {/* Sub-Topics List with Drag-and-Drop Reordering */}
            {selectedSubTopics.length > 0 ? (
              <div className="mb-4">
                <SkillMatrixSubTopicList
                  skillMatrixId={skillMatrix?.id}
                  topicId={topicId}
                  grade={formData.grade}
                  subTopics={selectedSubTopics}
                  onUpdate={() => {
                    // Optionally reload the skill matrix data if needed
                    // For now, we'll keep the current state
                  }}
                />
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 mb-4 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-gray-400"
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
                <p className="text-sm text-gray-600">
                  No sub-topics selected. Click the button below to add sub-topics or generate them using AI.
                </p>
              </div>
            )}

            {/* Generate Curriculum Button - Only shown when no sub-topics exist and not in view mode */}
            {!isViewMode && selectedSubTopics.length === 0 && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 flex items-center gap-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-purple-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      AI Curriculum Generation
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Generate sub-topics, skills, and learning objectives automatically using AI
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateCurriculum}
                    disabled={loading || !formData.grade}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    {loading ? 'Generating...' : 'Generate Curriculum'}
                  </button>
                </div>
                {!formData.grade && (
                  <p className="text-sm text-red-600 mt-2">
                    Please select a grade first
                  </p>
                )}
              </div>
            )}

            {/* Select Sub-Topics Button */}
            {!isViewMode && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900">Manage Sub-Topics</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {selectedSubTopics.length > 0 
                        ? 'Update your selection or use drag-and-drop above to reorder' 
                        : 'Select from existing sub-topics for this grade level'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenSubTopicSelector}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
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
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                      />
                    </svg>
                    {selectedSubTopics.length > 0 ? 'Update Selection' : 'Select Sub-Topics'}
                  </button>
                </div>
                {selectedSubTopics.length === 0 && (
                  <p className="text-sm text-gray-500 italic mt-2">
                    No sub-topics selected yet. Click the button above to choose sub-topics.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Active Status Toggle - Edit mode only */}
          {isEditMode && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">Entry Status</span>
                  <p className="text-xs text-gray-600 mt-1">
                    Inactive entries are hidden from students but data is preserved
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
                <span
                  className={`font-semibold ${
                    formData.isActive !== false ? 'text-green-600' : 'text-gray-600'
                  }`}
                >
                  {formData.isActive !== false ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          )}

          {/* View Mode - Additional Info */}
          {isViewMode && skillMatrix && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-800">Status:</span>
                <span
                  className={`font-medium ${
                    skillMatrix.isActive ? 'text-green-600' : 'text-gray-600'
                  }`}
                >
                  {skillMatrix.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-800">ID:</span>
                <span className="font-mono text-gray-900 text-xs">{skillMatrix.id}</span>
              </div>
              {skillMatrix.createdAt && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-800">Created:</span>
                  <span className="text-gray-900">
                    {new Date(skillMatrix.createdAt).toLocaleDateString()}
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
                {loading ? 'Saving...' : isCreateMode ? 'Create Entry' : 'Save Changes'}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* SubTopic Selector Modal */}
      <SubTopicSelectorModal
        isOpen={subTopicSelectorOpen}
        onClose={() => setSubTopicSelectorOpen(false)}
        onConfirm={handleSubTopicSelection}
        initialSelection={selectedSubTopics}
        title="Select Sub-Topics for Skill Matrix"
        confirmButtonText="Add Selected Sub-Topics"
      />
    </div>
  );
};

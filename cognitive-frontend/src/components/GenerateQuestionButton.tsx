import React, { useState, useEffect } from 'react';
import TagAutocomplete, { type Tag } from './TagAutocomplete';
import TopicAutocomplete from './TopicAutocomplete';
import { getUserRole } from '../services/authService';
import { fetchSubTopicsByTopic } from '../services/subTopicService';
import type { Topic } from '../types/learningPath.types';
import type { SubTopic } from '../types/subtopic.types';

export interface GenerateQuestionButtonProps {
  topicId?: string | null;
  grade?: string | null;
  subTopic?: string | null;
  variant?: 'button' | 'empty-state';
  className?: string;
  onGenerate?: (skills: Tag[], domains?: Tag[], expertise?: string | null, response?: any) => void | Promise<void>;
}

const GenerateQuestionButton: React.FC<GenerateQuestionButtonProps> = ({
  topicId,
  grade,
  subTopic,
  variant = 'button',
  className = '',
  onGenerate,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<Tag[]>([]);
  const [selectedDomains, setSelectedDomains] = useState<Tag[]>([]);
  const [selectedExpertise, setSelectedExpertise] = useState<string>('');
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [selectedQuestionType, setSelectedQuestionType] = useState<string>('');
  const [selectedAssessmentType, setSelectedAssessmentType] = useState<string>('traditional');
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [selectedSubTopics, setSelectedSubTopics] = useState<SubTopic[]>([]);
  const [generating, setGenerating] = useState(false);
  const [userRole, setUserRole] = useState<'student' | 'educator' | 'admin' | null>(null);

  // Get user role on mount
  useEffect(() => {
    const role = getUserRole();
    setUserRole(role);
  }, []);

  const handleOpenModal = () => {
    setShowModal(true);
    setSelectedSkills([]);
    setSelectedDomains([]);
    setSelectedExpertise('');
    setSelectedGrade(grade || '');
    setSelectedQuestionType('');
    setSelectedAssessmentType('traditional');
    setSelectedTopic(null);
    setSelectedSubTopics([]);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSkills([]);
    setSelectedDomains([]);
    setSelectedExpertise('');
    setSelectedGrade('');
    setSelectedQuestionType('');
    setSelectedAssessmentType('traditional');
    setSelectedTopic(null);
    setSelectedSubTopics([]);
  };

  const handleGenerate = async () => {
    if (selectedSkills.length === 0) {
      return;
    }

    // Admin validation: require grade, expertise, and assessment type
    if (userRole === 'admin') {
      if (!selectedGrade || !selectedExpertise) {
        alert('Grade and expertise are required for admin question generation.');
        return;
      }
    }

    setGenerating(true);
    try {
      // Generate question via API
      const api = (await import('../services/api')).default;

      let response;
      
      // Use selected topic/subtopics or fallback to props
      const finalTopicId = selectedTopic?.id || topicId;
      const finalSubTopics = selectedSubTopics.length > 0 
        ? selectedSubTopics.map(st => st.slug || st.id)
        : (subTopic ? [subTopic] : undefined);
      const finalTopics = [
        ...(finalTopicId ? [finalTopicId] : []),
        ...(finalSubTopics || []),
      ];

      if (userRole === 'admin') {
        // Admin: Use generate-simple endpoint with all required fields
        response = await api.post('/api/question/generate-simple', {
          topics: finalTopics.length > 0 ? finalTopics : selectedSkills.map(s => s.name),
          topicId: finalTopicId,
          subTopics: finalSubTopics,
          domain: selectedDomains[0]?.name || 'General',
          grade: selectedGrade,
          expertise: selectedExpertise,
          questionType: selectedQuestionType || undefined,
          assessmentType: selectedAssessmentType || 'traditional',
          assessmentMode: 'practice',
          skills: selectedSkills.map(s => s.name),
        });
      } else {
        // Student/Educator: Use original generate endpoint
        response = await api.post('/api/question/generate', {
          topics: finalTopics.length > 0 ? finalTopics : selectedSkills.map(s => s.name),
          topicId: finalTopicId,
          subTopics: finalSubTopics,
          grade: selectedGrade || grade || undefined,
          subTopic,
          domain: selectedDomains[0]?.name,
          expertise: selectedExpertise || undefined,
          assessmentType: 'hybrid',
          assessmentMode: 'practice',
          skills: selectedSkills.map(s => s.name),
        });
      }

      // Call the onGenerate callback with the response
      if (onGenerate) {
        await onGenerate(selectedSkills, selectedDomains, selectedExpertise || null, response.data);
      }
      
      handleCloseModal();
    } catch (err) {
      console.error('Error generating question:', err);
      alert('Failed to generate question. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  if (variant === 'empty-state') {
    // Empty state variant with full card
    return (
      <>
        <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 sm:p-12 text-center ${className}`}>
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-primary mb-2">No Questions Yet</h3>
          <p className="text-secondary mb-6 max-w-md mx-auto">
            {subTopic 
              ? `No questions available for "${subTopic}" yet. Generate your first question to get started!`
              : 'No questions available yet. Generate your first question to get started!'
            }
          </p>
          <button
            onClick={handleOpenModal}
            className="btn btn-primary"
          >
            Generate First Question
          </button>
        </div>

        {/* Modal */}
        {showModal && (
          <GenerateQuestionModal
            topicId={topicId}
            grade={grade}
            subTopic={subTopic}
            selectedSkills={selectedSkills}
            onSelectedSkillsChange={setSelectedSkills}
            selectedDomains={selectedDomains}
            onSelectedDomainsChange={setSelectedDomains}
            selectedExpertise={selectedExpertise}
            onSelectedExpertiseChange={setSelectedExpertise}
            selectedGrade={selectedGrade}
            onSelectedGradeChange={setSelectedGrade}
            selectedQuestionType={selectedQuestionType}
            onSelectedQuestionTypeChange={setSelectedQuestionType}
            selectedAssessmentType={selectedAssessmentType}
            onSelectedAssessmentTypeChange={setSelectedAssessmentType}
            selectedTopic={selectedTopic}
            onSelectedTopicChange={setSelectedTopic}
            selectedSubTopics={selectedSubTopics}
            onSelectedSubTopicsChange={setSelectedSubTopics}
            userRole={userRole}
            onGenerate={handleGenerate}
            onClose={handleCloseModal}
            generating={generating}
          />
        )}
      </>
    );
  }

  // Default button variant
  return (
    <>
      <button
        onClick={handleOpenModal}
        className={`btn btn-primary whitespace-nowrap ${className}`}
      >
        ✨ Generate New Question
      </button>

      {/* Modal */}
      {showModal && (
        <GenerateQuestionModal
          topicId={topicId}
          grade={grade}
          subTopic={subTopic}
          selectedSkills={selectedSkills}
          onSelectedSkillsChange={setSelectedSkills}
          selectedDomains={selectedDomains}
          onSelectedDomainsChange={setSelectedDomains}
          selectedExpertise={selectedExpertise}
          onSelectedExpertiseChange={setSelectedExpertise}
          selectedGrade={selectedGrade}
          onSelectedGradeChange={setSelectedGrade}
          selectedQuestionType={selectedQuestionType}
          onSelectedQuestionTypeChange={setSelectedQuestionType}
          selectedAssessmentType={selectedAssessmentType}
          onSelectedAssessmentTypeChange={setSelectedAssessmentType}
          selectedTopic={selectedTopic}
          onSelectedTopicChange={setSelectedTopic}
          selectedSubTopics={selectedSubTopics}
          onSelectedSubTopicsChange={setSelectedSubTopics}
          userRole={userRole}
          onGenerate={handleGenerate}
          onClose={handleCloseModal}
          generating={generating}
        />
      )}
    </>
  );
};

// Modal Component
interface GenerateQuestionModalProps {
  topicId?: string | null;
  grade?: string | null;
  subTopic?: string | null;
  selectedSkills: Tag[];
  onSelectedSkillsChange: (skills: Tag[]) => void;
  selectedDomains: Tag[];
  onSelectedDomainsChange: (domains: Tag[]) => void;
  selectedExpertise: string;
  onSelectedExpertiseChange: (expertise: string) => void;
  selectedGrade: string;
  onSelectedGradeChange: (grade: string) => void;
  selectedQuestionType: string;
  onSelectedQuestionTypeChange: (type: string) => void;
  selectedAssessmentType: string;
  onSelectedAssessmentTypeChange: (type: string) => void;
  selectedTopic: Topic | null;
  onSelectedTopicChange: (topic: Topic | null) => void;
  selectedSubTopics: SubTopic[];
  onSelectedSubTopicsChange: (subTopics: SubTopic[]) => void;
  userRole: 'student' | 'educator' | 'admin' | null;
  onGenerate: () => void;
  onClose: () => void;
  generating: boolean;
}

const GenerateQuestionModal: React.FC<GenerateQuestionModalProps> = ({
  topicId: _topicId,
  grade: _grade,
  subTopic: _subTopic,
  selectedSkills,
  onSelectedSkillsChange,
  selectedDomains,
  onSelectedDomainsChange,
  selectedExpertise,
  onSelectedExpertiseChange,
  selectedGrade,
  onSelectedGradeChange,
  selectedQuestionType,
  onSelectedQuestionTypeChange,
  selectedAssessmentType,
  onSelectedAssessmentTypeChange,
  selectedTopic,
  onSelectedTopicChange,
  selectedSubTopics,
  onSelectedSubTopicsChange,
  userRole,
  onGenerate,
  onClose,
  generating,
}) => {
  const isAdmin = userRole === 'admin';
  const [availableSubTopics, setAvailableSubTopics] = useState<SubTopic[]>([]);
  const [loadingSubTopics, setLoadingSubTopics] = useState(false);

  // Load subtopics when topic changes
  useEffect(() => {
    if (selectedTopic) {
      loadSubTopics(selectedTopic.id);
    } else {
      setAvailableSubTopics([]);
      onSelectedSubTopicsChange([]);
    }
  }, [selectedTopic]);

  const loadSubTopics = async (topicId: string) => {
    setLoadingSubTopics(true);
    try {
      const data = await fetchSubTopicsByTopic(topicId, { isActive: true });
      setAvailableSubTopics(data);
    } catch (error) {
      console.error('Failed to load subtopics:', error);
      setAvailableSubTopics([]);
    } finally {
      setLoadingSubTopics(false);
    }
  };

  const handleToggleSubTopic = (subTopic: SubTopic) => {
    const isSelected = selectedSubTopics.some(st => st.id === subTopic.id);
    if (isSelected) {
      onSelectedSubTopicsChange(selectedSubTopics.filter(st => st.id !== subTopic.id));
    } else {
      onSelectedSubTopicsChange([...selectedSubTopics, subTopic]);
    }
  };

  const getComplexityBadge = (complexity: string) => {
    const styles: Record<string, string> = {
      basic: 'bg-green-100 text-green-700',
      intermediate: 'bg-yellow-100 text-yellow-700',
      advanced: 'bg-orange-100 text-orange-700',
      expert: 'bg-red-100 text-red-700',
    };
    return styles[complexity] || 'bg-gray-100 text-gray-700';
  };

  // Grade options (simplified list for UI)
  const gradeOptions = [
    { code: 'GRADE_1', label: 'Grade 1' },
    { code: 'GRADE_2', label: 'Grade 2' },
    { code: 'GRADE_3', label: 'Grade 3' },
    { code: 'GRADE_4', label: 'Grade 4' },
    { code: 'GRADE_5', label: 'Grade 5' },
    { code: 'GRADE_6', label: 'Grade 6' },
    { code: 'GRADE_7', label: 'Grade 7' },
    { code: 'GRADE_8', label: 'Grade 8' },
    { code: 'GRADE_9', label: 'Grade 9' },
    { code: 'GRADE_10', label: 'Grade 10' },
    { code: 'GRADE_11', label: 'Grade 11' },
    { code: 'GRADE_12', label: 'Grade 12' },
    { code: 'UNDERGRAD_YEAR_1', label: 'Undergraduate Year 1' },
    { code: 'UNDERGRAD_YEAR_2', label: 'Undergraduate Year 2' },
    { code: 'UNDERGRAD_YEAR_3', label: 'Undergraduate Year 3' },
    { code: 'UNDERGRAD_YEAR_4', label: 'Undergraduate Year 4' },
    { code: 'POSTGRAD_YEAR_1', label: 'Postgraduate Year 1' },
    { code: 'POSTGRAD_YEAR_2', label: 'Postgraduate Year 2' },
  ];

  const questionTypes = [
    { value: 'multiple-choice', label: 'Multiple Choice' },
    { value: 'multiple-select', label: 'Multiple Select' },
    { value: 'true-false', label: 'True/False' },
    { value: 'short-answer', label: 'Short Answer' },
    { value: 'essay', label: 'Essay' },
    { value: 'numeric', label: 'Numeric' },
    { value: 'fill-blank', label: 'Fill in the Blank' },
    { value: 'matching', label: 'Matching' },
    { value: 'ordering', label: 'Ordering' },
    { value: 'code', label: 'Code' },
    { value: 'scenario', label: 'Scenario' },
  ];

  const assessmentTypes = [
    { value: 'traditional', label: 'Traditional' },
    { value: 'thinking-profiling', label: 'Thinking Profiling' },
    { value: 'hybrid', label: 'Hybrid' },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-500/10 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-2xl font-bold text-primary">Generate New Question</h2>
            <p className="text-sm text-secondary mt-1">
              Select skills to focus on for this question
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-secondary hover:text-primary transition-colors"
            disabled={generating}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Topic Selection */}
          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              Topic
            </label>
            <p className="text-xs text-secondary mb-3">
              Search and select a topic to generate questions for (optional)
            </p>
            <TopicAutocomplete
              value={selectedTopic}
              onChange={onSelectedTopicChange}
              placeholder="Type to search topics (e.g., Algebra, Data Structures)..."
            />
          </div>

          {/* SubTopic Selection */}
          {selectedTopic && (
            <div>
              <label className="block text-sm font-semibold text-primary mb-2">
                Related Sub-Topics
              </label>
              <p className="text-xs text-secondary mb-3">
                Select specific sub-topics to focus on (optional)
              </p>
              {loadingSubTopics ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : availableSubTopics.length === 0 ? (
                <div className="text-sm text-secondary py-4 text-center">
                  No sub-topics available for this topic
                </div>
              ) : (
                <div className="border border-border rounded-lg max-h-60 overflow-y-auto">
                  {availableSubTopics.map((subTopic) => {
                    const isSelected = selectedSubTopics.some(st => st.id === subTopic.id);
                    return (
                      <div
                        key={subTopic.id}
                        onClick={() => handleToggleSubTopic(subTopic)}
                        className={`p-3 border-b border-border last:border-b-0 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-900/20'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // Handled by parent div
                            className="w-4 h-4 text-primary border-border rounded focus:ring-2 focus:ring-primary/40"
                          />
                          <div className="flex-1">
                            <div className="font-medium text-sm text-primary">
                              {subTopic.name}
                            </div>
                            {subTopic.description && (
                              <div className="text-xs text-secondary mt-1">
                                {subTopic.description}
                              </div>
                            )}
                          </div>
                          <span className={`px-2 py-1 text-xs rounded ${getComplexityBadge(subTopic.complexity)}`}>
                            {subTopic.complexity}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {selectedSubTopics.length > 0 && (
                <div className="mt-2 text-xs text-secondary">
                  {selectedSubTopics.length} sub-topic(s) selected
                </div>
              )}
            </div>
          )}

          {/* Admin: Grade Selection */}
          {isAdmin && (
            <div>
              <label className="block text-sm font-semibold text-primary mb-2">
                Grade Level <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-secondary mb-3">
                Select the target grade level for this question
              </p>
              <select
                className="w-full rounded-md border border-border bg-white dark:bg-gray-800 px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                value={selectedGrade}
                onChange={(e) => onSelectedGradeChange(e.target.value)}
              >
                <option value="">Select grade...</option>
                {gradeOptions.map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Skill Selection */}
          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              Skills to Focus On <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-secondary mb-3">
              Type at least 3 characters to search for existing skills or create new ones
            </p>
            <TagAutocomplete
              category="skill"
              value={selectedSkills}
              onChange={onSelectedSkillsChange}
              placeholder="Search or add skills (e.g., problem solving, logic, etc.)..."
              maxTags={5}
            />
          </div>

          {/* Domain Selection */}
          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              Domain {isAdmin && <span className="text-red-500">*</span>}
            </label>
            <p className="text-xs text-secondary mb-3">
              Add a subject domain to help the generator focus (e.g., Math, CS, General)
            </p>
            <TagAutocomplete
              category="domain"
              value={selectedDomains}
              onChange={onSelectedDomainsChange}
              placeholder="Search or add a domain (e.g., Mathematics, Computer Science)..."
              maxTags={1}
            />
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-sm font-semibold text-primary mb-2">
              Difficulty Level {isAdmin && <span className="text-red-500">*</span>}
            </label>
            <p className="text-xs text-secondary mb-3">
              Select a human-readable difficulty band
            </p>
            <select
              className="w-full rounded-md border border-border bg-white dark:bg-gray-800 px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
              value={selectedExpertise}
              onChange={(event) => onSelectedExpertiseChange(event.target.value)}
            >
              <option value="">Select difficulty...</option>
              <option value="Novice">Novice</option>
              <option value="Developing">Developing</option>
              <option value="Competent">Competent</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          {/* Admin: Question Type Selection */}
          {isAdmin && (
            <div>
              <label className="block text-sm font-semibold text-primary mb-2">
                Question Type
              </label>
              <p className="text-xs text-secondary mb-3">
                Select the type of question (leave blank for auto-selection)
              </p>
              <select
                className="w-full rounded-md border border-border bg-white dark:bg-gray-800 px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                value={selectedQuestionType}
                onChange={(e) => onSelectedQuestionTypeChange(e.target.value)}
              >
                <option value="">Auto-select...</option>
                {questionTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Admin: Assessment Type Selection */}
          {isAdmin && (
            <div>
              <label className="block text-sm font-semibold text-primary mb-2">
                Assessment Type <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-secondary mb-3">
                Choose the evaluation approach for this question
              </p>
              <select
                className="w-full rounded-md border border-border bg-white dark:bg-gray-800 px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                value={selectedAssessmentType}
                onChange={(e) => onSelectedAssessmentTypeChange(e.target.value)}
              >
                {assessmentTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="text-blue-600 dark:text-blue-400 flex-shrink-0">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-blue-800 dark:text-blue-300">
                <p className="font-semibold mb-1">
                  {isAdmin ? 'Admin Question Generation' : 'AI-Powered Question Generation'}
                </p>
                <p>
                  {isAdmin 
                    ? 'You have full control over all question parameters. All required fields must be provided.'
                    : 'The question will be tailored to the selected skills and context. You can select up to 5 skills.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-border">
          <button
            onClick={onClose}
            className="btn btn-outline"
            disabled={generating}
          >
            Cancel
          </button>
          <button
            onClick={onGenerate}
            className="btn btn-primary"
            disabled={
              selectedSkills.length === 0 || 
              generating || 
              (isAdmin && (!selectedGrade || !selectedExpertise))
            }
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating...
              </>
            ) : (
              '✨ Generate Question'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateQuestionButton;

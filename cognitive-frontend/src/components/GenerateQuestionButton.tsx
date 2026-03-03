import React, { useState } from 'react';
import TagAutocomplete, { type Tag } from './TagAutocomplete';

export interface GenerateQuestionButtonProps {
  topicId?: string | null;
  grade?: string | null;
  subTopic?: string | null;
  variant?: 'button' | 'empty-state';
  className?: string;
  onGenerate?: (skills: Tag[], domains?: Tag[], expertise?: string | null) => void;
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
  const [generating, setGenerating] = useState(false);

  const handleOpenModal = () => {
    setShowModal(true);
    setSelectedSkills([]);
    setSelectedDomains([]);
    setSelectedExpertise('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSkills([]);
    setSelectedDomains([]);
    setSelectedExpertise('');
  };

  const handleGenerate = async () => {
    if (selectedSkills.length === 0) {
      return;
    }

    setGenerating(true);
    try {
      if (onGenerate) {
        await onGenerate(selectedSkills, selectedDomains, selectedExpertise || null);
      } else {
        // Default behavior: generate question via API
        const api = (await import('../services/api')).default;
        const topics = [
          ...(topicId ? [topicId] : []),
          ...(subTopic ? [subTopic] : []),
        ];
        const response = await api.post('/api/question/generate', {
          topics: topics.length > 0 ? topics : selectedSkills.map(s => s.name),
          topicId,
          subTopics: subTopic ? [subTopic] : undefined,
          grade: grade || undefined,
          subTopic,
          domain: selectedDomains[0]?.name,
          expertise: selectedExpertise || undefined,
          assessmentType: 'hybrid',
          assessmentMode: 'practice',
          skills: selectedSkills.map(s => s.name),
        });

        // Optionally refresh the page or redirect
        window.location.reload();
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
  onGenerate: () => void;
  onClose: () => void;
  generating: boolean;
}

const GenerateQuestionModal: React.FC<GenerateQuestionModalProps> = ({
  topicId,
  grade,
  subTopic,
  selectedSkills,
  onSelectedSkillsChange,
  selectedDomains,
  onSelectedDomainsChange,
  selectedExpertise,
  onSelectedExpertiseChange,
  onGenerate,
  onClose,
  generating,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/10 backdrop-blur-sm">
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
          {/* Context Info */}
          {(topicId || grade || subTopic) && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-secondary mb-2">Question Context</h3>
              <div className="flex flex-wrap gap-2">
                {subTopic && (
                  <span className="px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-sm">
                    {subTopic}
                  </span>
                )}
                {grade && (
                  <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-sm">
                    Grade {grade}
                  </span>
                )}
              </div>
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
              Domain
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
              Difficulty Level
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
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="text-blue-600 dark:text-blue-400 flex-shrink-0">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="text-sm text-blue-800 dark:text-blue-300">
                <p className="font-semibold mb-1">AI-Powered Question Generation</p>
                <p>The question will be tailored to the selected skills and context. You can select up to 5 skills.</p>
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
            disabled={selectedSkills.length === 0 || generating}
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

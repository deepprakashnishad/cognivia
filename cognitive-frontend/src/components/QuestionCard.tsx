import React from 'react';
import { Link } from 'react-router-dom';
import { gradeCodeToLabel } from '../constants/grading';
import '../styles/components/QuestionCard.css';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface QuestionCardData {
  id: string;
  title: string;
  type: string;
  problemStatement: string;
  context?: string | null;
  instructions?: string | null;
  difficultyLevel: number;
  targetGrade?: string | null;
  cognitiveComplexity?: string | null;
  estimatedTime?: number | null;   // seconds
  points?: number;
  autoGradable?: boolean;
  partialCreditAllowed?: boolean;
  hints?: unknown[];
  solutionSteps?: unknown[];
  relatedConcepts?: string[];
  prerequisites?: string[];
  subTopics?: string[];
  tags?: string[];
  // Computed by backend customToJSON from difficultyLevel
  proficiencyLabel?: string | null; // e.g. 'Novice', 'Competent', 'Expert'
  proficiencyLevel?: number | null; // 1–5
  age?: string | null;              // e.g. '12-14'
  stage?: string | null;            // e.g. 'SCHOOL', 'UNDERGRAD'
  // Usage stats
  timesAttempted?: number;
  timesCorrect?: number;
  averageScore?: number;
  averageTime?: number;           // seconds
  language?: string;
  createdAt: string;
}

export interface QuestionCardProps {
  question: QuestionCardData;
  /** Called when user clicks anywhere on the card body (not the action buttons) */
  onClick?: () => void;
  /** Show usage statistics row. Default true when timesAttempted > 0 */
  showStats?: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const QUESTION_TYPE_LABELS: Record<string, string> = {
  'multiple-choice':  'Multiple Choice',
  'multiple-select':  'Multiple Select',
  'true-false':       'True / False',
  'short-answer':     'Short Answer',
  'essay':            'Essay',
  'numeric':          'Numeric',
  'fill-blank':       'Fill in the Blank',
  'matching':         'Matching',
  'ordering':         'Ordering',
  'code':             'Code',
  'code-completion':  'Code Completion',
  'code-correction':  'Code Correction',
  'code-review':      'Code Review',
  'debugging':        'Debugging',
  'refactoring':      'Refactoring',
  'scenario':         'Scenario',
  'scenario-analysis':'Scenario Analysis',
  'system-design':    'System Design',
  'interactive':      'Interactive',
};

const QUESTION_TYPE_ICONS: Record<string, string> = {
  'multiple-choice': '🔘', 'multiple-select': '☑️', 'true-false': '⚖️',
  'short-answer': '✍️', 'essay': '📝', 'numeric': '🔢',
  'fill-blank': '🔲', 'matching': '🔗', 'ordering': '🔢',
  'code': '💻', 'code-completion': '💻', 'code-correction': '🐛',
  'code-review': '🔍', 'debugging': '🐞', 'refactoring': '🔧',
  'scenario': '🎭', 'scenario-analysis': '🔬', 'system-design': '🏗️',
  'interactive': '🎮',
};

// Color is now handled entirely in CSS via data-bloom attribute.
const BLOOM_META: Record<string, { label: string; icon: string }> = {
  remember:  { label: 'Remember',   icon: '🧠' },
  understand:{ label: 'Understand', icon: '💡' },
  apply:     { label: 'Apply',      icon: '⚙️' },
  analyze:   { label: 'Analyze',    icon: '🔬' },
  evaluate:  { label: 'Evaluate',   icon: '⚖️' },
  create:    { label: 'Create',     icon: '✨' },
};

function getDifficultyMeta(level: number): { barsLevel: 1 | 2 | 3; tier: 'easy' | 'medium' | 'hard' } {
  if (level <= 20) return { barsLevel: 1, tier: 'easy' };
  if (level <= 40) return { barsLevel: 2, tier: 'medium' };
  return             { barsLevel: 3, tier: 'hard' };
}

// Active / inactive bar colours are set by CSS via data-tier on the parent.
function DifficultyBars({ level, tier }: { level: 1 | 2 | 3; tier: 'easy' | 'medium' | 'hard' }) {
  return (
    <span className="difficulty-bars" data-tier={tier} aria-hidden="true">
      <span className={`difficulty-bar difficulty-bar--1${level >= 1 ? ' is-active' : ''}`} />
      <span className={`difficulty-bar difficulty-bar--2${level >= 2 ? ' is-active' : ''}`} />
      <span className={`difficulty-bar difficulty-bar--3${level >= 3 ? ' is-active' : ''}`} />
    </span>
  );
}

function formatTime(seconds: number): string {
  if (seconds < 60)  return `<1 min`;
  if (seconds < 120) return `1 min`;
  return `${Math.round(seconds / 60)} mins`;
}

function formatSuccessRate(attempted: number, correct: number): string {
  if (attempted === 0) return '—';
  return `${Math.round((correct / attempted) * 100)}%`;
}

// ─── Component ───────────────────────────────────────────────────────────────

const QuestionCard: React.FC<QuestionCardProps> = ({ question, onClick, showStats }) => {
  const diff         = getDifficultyMeta(question.difficultyLevel);
  const bloom        = question.cognitiveComplexity ? BLOOM_META[question.cognitiveComplexity] : null;
  const typeLabel    = QUESTION_TYPE_LABELS[question.type] ?? question.type;
  const typeIcon     = QUESTION_TYPE_ICONS[question.type] ?? '❓';
  const questionUrl  = `/student/questions/${question.id}`;
  const hasAttempts  = (question.timesAttempted ?? 0) > 0;
  const displayStats = showStats ?? hasAttempts;
  const concepts     = (question.relatedConcepts ?? []).slice(0, 4);
  const prereqs      = question.prerequisites ?? [];
  const hintCount    = question.hints?.length ?? 0;
  const hasSteps     = (question.solutionSteps?.length ?? 0) > 0;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className="question-card"
    >
      <div className="question-card-body">

        {/* ── Row 1: Badges ── */}
        <div className="question-badge-row">

          {/* Question type */}
          <span className="badge-pill badge-pill-type">
            <span>{typeIcon}</span>
            <span>{typeLabel}</span>
          </span>

          {/* Difficulty */}
          <span className="badge-pill-difficulty" data-tier={diff.tier}>
            <DifficultyBars level={diff.barsLevel} tier={diff.tier} />
            {question.proficiencyLabel ?? '—'}
          </span>

          {/* Bloom's / Cognitive complexity */}
          {bloom && (
            <span
              className="badge-pill badge-pill-bloom"
              data-bloom={question.cognitiveComplexity}
            >
              <span>{bloom.icon}</span>
              {bloom.label}
            </span>
          )}

          {/* Auto-graded indicator */}
          {question.autoGradable === false && (
            <span className="badge-pill badge-pill-manual">
              👤 Manual Review
            </span>
          )}

          {/* Partial credit */}
          {question.partialCreditAllowed && (
            <span className="badge-pill badge-pill-partial">
              Partial Credit
            </span>
          )}
        </div>

        {/* ── Row 2: Title ── */}
        <h3 className="question-card-title">
          {question.title}
        </h3>

        {/* ── Row 3: Problem preview ── */}
        {question.context && (
          <p className="question-card-context">
            📖 {question.context}
          </p>
        )}
        <p className="question-card-problem">
          {question.problemStatement}
        </p>

        {/* ── Row 4: Meta info grid ── */}
        <div className="meta-row question-card-meta">

          {question.targetGrade && (
            <span className="meta-item">
              🎓 <span className="meta-value">{gradeCodeToLabel(question.targetGrade)}</span>
            </span>
          )}

          {question.stage && (
            <span className="meta-item">
              🏫 <span className="meta-value">{question.stage.charAt(0) + question.stage.slice(1).toLowerCase()}</span>
            </span>
          )}

          {question.age && (
            <span className="meta-item">
              👤 <span className="meta-value">Age {question.age}</span>
            </span>
          )}

          {question.estimatedTime != null && question.estimatedTime > 0 && (
            <span className="meta-item">
              ⏱️ <span className="meta-value">{formatTime(question.estimatedTime)}</span>
            </span>
          )}

          {question.points != null && (
            <span className="meta-item">
              🏆 <span className="meta-value">{question.points} pt{question.points !== 1 ? 's' : ''}</span>
            </span>
          )}

          {hintCount > 0 && (
            <span className="meta-item">
              💡 <span className="meta-value">{hintCount} hint{hintCount !== 1 ? 's' : ''}</span>
            </span>
          )}

          {hasSteps && (
            <span className="meta-item">
              📋 Step-by-step solution
            </span>
          )}

          {question.language && question.language !== 'en' && (
            <span className="meta-item" style={{ textTransform: 'uppercase' }}>
              🌐 {question.language}
            </span>
          )}

        </div>

        {/* ── Row 5: Related concepts ── */}
        {concepts.length > 0 && (
          <div className="question-chips-row">
            <span className="question-chips-label">Concepts:</span>
            {concepts.map((c) => (
              <span key={c} className="chip chip-concept">{c}</span>
            ))}
            {(question.relatedConcepts?.length ?? 0) > 4 && (
              <span className="question-chips-overflow">
                +{(question.relatedConcepts?.length ?? 0) - 4} more
              </span>
            )}
          </div>
        )}

        {/* ── Row 6: Prerequisites ── */}
        {prereqs.length > 0 && (
          <div className="question-chips-row">
            <span className="question-chips-label">Needs:</span>
            {prereqs.slice(0, 3).map((p) => (
              <span key={p} className="chip chip-prereq">{p}</span>
            ))}
            {prereqs.length > 3 && (
              <span className="question-chips-overflow">+{prereqs.length - 3} more</span>
            )}
          </div>
        )}

        {/* ── Row 7: Usage stats (only if attempted) ── */}
        {displayStats && (
          <div className="question-card-stats">
            <span>
              Attempts: <strong className="meta-value">{question.timesAttempted ?? 0}</strong>
            </span>
            <span>
              Success: <strong className="meta-value">
                {formatSuccessRate(question.timesAttempted ?? 0, question.timesCorrect ?? 0)}
              </strong>
            </span>
            {(question.averageTime ?? 0) > 0 && (
              <span>
                Avg time: <strong className="meta-value">{formatTime(question.averageTime!)}</strong>
              </span>
            )}
          </div>
        )}

        {/* ── Row 8: Action button ── */}
        <div
          className="question-card-action"
          onClick={(e) => e.stopPropagation()}
        >
          <Link
            to={questionUrl}
            className="btn btn-primary question-card-attempt-btn"
          >
            <span>▶</span>
            <span>Attempt Question</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default QuestionCard;

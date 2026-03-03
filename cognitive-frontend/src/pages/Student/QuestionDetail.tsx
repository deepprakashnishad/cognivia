/**
 * QuestionDetail.tsx
 *
 * Full question attempt page. Adapts the answer-input UI to the question type.
 * Covers all 19 question types defined in the Question model.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { gradeCodeToLabel } from '../../constants/grading';
import { STUDENT_ROUTES } from '../../constants/routes';
import api from '../../services/api';
import '../../styles/components/QuestionDetail.css';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AnswerOption {
  id: string;
  text: string;
  isCorrect?: boolean;
  explanation?: string;
  // matching
  promptId?: string;
  responseId?: string;
  matchesPromptId?: string;
  // ordering
  correctOrder?: number;
}

interface Question {
  id: string;
  title: string;
  type: string;
  problemStatement: string;
  context?: string | null;
  instructions?: string | null;
  sampleCode?: string | null;
  answerOptions: AnswerOption[];
  difficultyLevel: number;
  targetGrade?: string | null;
  cognitiveComplexity?: string | null;
  estimatedTime?: number | null;
  points?: number;
  autoGradable?: boolean;
  partialCreditAllowed?: boolean;
  hints?: Array<{ level: number; text: string }>;
  solutionSteps?: unknown[];
  relatedConcepts?: string[];
  prerequisites?: string[];
  subTopics?: string[];
  tags?: string[];
  // Computed by backend customToJSON
  proficiencyLabel?: string | null;
  proficiencyLevel?: number | null;
  age?: string | null;
  stage?: string | null;
  timesAttempted?: number;
  timesCorrect?: number;
  averageScore?: number;
  language?: string;
  domain?: string;
  topics?: string[];
  metadata?: {
    bloomLevel?: string;
    estimatedMinutes?: number;
    keySkills?: string[];
    [key: string]: unknown;
  };
  createdAt: string;
}

// Loose answer bag — each type uses only the relevant keys
interface AnswerState {
  selectedId?: string;           // multiple-choice
  selectedIds?: string[];        // multiple-select
  boolValue?: boolean | null;    // true-false
  text?: string;                 // short-answer, essay, fill-blank, scenario, …
  numericValue?: string;         // numeric
  matchPairs?: Record<string, string>; // matching: promptId → responseId
  sequence?: string[];           // ordering
  code?: string;                 // code*
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CODE_TYPES = new Set([
  'code', 'code-completion', 'code-correction',
  'code-review', 'debugging', 'refactoring',
]);
const LONG_TEXT_TYPES = new Set([
  'scenario', 'scenario-analysis', 'system-design', 'interactive', 'essay',
]);

function getDifficultyMeta(level: number): { barsLevel: 1 | 2 | 3; tier: 'easy' | 'medium' | 'hard' } {
  if (level <= 20) return { barsLevel: 1, tier: 'easy' };
  if (level <= 40) return { barsLevel: 2, tier: 'medium' };
  return             { barsLevel: 3, tier: 'hard' };
}

// Active / inactive bar colours are driven by CSS via data-tier on the parent.
function DifficultyBars({ level, tier }: { level: 1 | 2 | 3; tier: 'easy' | 'medium' | 'hard' }) {
  return (
    <span className="difficulty-bars" data-tier={tier} aria-hidden="true">
      <span className={`difficulty-bar difficulty-bar--1${level >= 1 ? ' is-active' : ''}`} />
      <span className={`difficulty-bar difficulty-bar--2${level >= 2 ? ' is-active' : ''}`} />
      <span className={`difficulty-bar difficulty-bar--3${level >= 3 ? ' is-active' : ''}`} />
    </span>
  );
}

function formatTime(seconds: number) {
  if (seconds < 60)  return `${seconds}s`;
  if (seconds < 120) return '1 min';
  return `${Math.round(seconds / 60)} min`;
}

// Colours handled by CSS via data-bloom attribute on the badge element.
const BLOOM_META: Record<string, { label: string; icon: string }> = {
  remember:   { label: 'Remember',   icon: '🧠' },
  understand: { label: 'Understand', icon: '💡' },
  apply:      { label: 'Apply',      icon: '⚙️' },
  analyze:    { label: 'Analyze',    icon: '🔬' },
  evaluate:   { label: 'Evaluate',   icon: '⚖️' },
  create:     { label: 'Create',     icon: '✨' },
};

const TYPE_LABELS: Record<string, string> = {
  'multiple-choice': 'Multiple Choice', 'multiple-select': 'Multiple Select',
  'true-false': 'True / False',  'short-answer': 'Short Answer', 'essay': 'Essay',
  'numeric': 'Numeric', 'fill-blank': 'Fill in the Blank', 'matching': 'Matching',
  'ordering': 'Ordering', 'code': 'Code', 'code-completion': 'Code Completion',
  'code-correction': 'Code Correction', 'code-review': 'Code Review',
  'debugging': 'Debugging', 'refactoring': 'Refactoring',
  'scenario': 'Scenario', 'scenario-analysis': 'Scenario Analysis',
  'system-design': 'System Design', 'interactive': 'Interactive',
};

function isAnswerEmpty(type: string, ans: AnswerState): boolean {
  if (type === 'multiple-choice') return !ans.selectedId;
  if (type === 'multiple-select') return !ans.selectedIds?.length;
  if (type === 'true-false') return ans.boolValue === null || ans.boolValue === undefined;
  if (type === 'numeric') return !ans.numericValue?.trim();
  if (type === 'matching') return !Object.keys(ans.matchPairs ?? {}).length;
  if (type === 'ordering') return !ans.sequence?.length;
  if (CODE_TYPES.has(type)) return !ans.code?.trim();
  return !ans.text?.trim();
}

// ─── Answer Input Sub-components ─────────────────────────────────────────────

/** Multiple Choice */
function MCQInput({ options, selected, onChange }: {
  options: AnswerOption[]; selected: string; onChange: (id: string) => void;
}) {
  return (
    <div className="qd-options-list">
      {options.map((opt, i) => (
        <button
          key={opt.id}
          onClick={() => onChange(opt.id)}
          className={`qd-option-btn${selected === opt.id ? ' qd-option-btn--selected' : ''}`}
        >
          <span className={`qd-mcq-indicator${selected === opt.id ? ' is-selected' : ''}`}>
            {selected === opt.id ? '✓' : String.fromCharCode(65 + i)}
          </span>
          <span className="qd-option-text">{opt.text}</span>
        </button>
      ))}
    </div>
  );
}

/** Multiple Select */
function MSQInput({ options, selected, onChange }: {
  options: AnswerOption[]; selected: string[]; onChange: (ids: string[]) => void;
}) {
  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id]);

  return (
    <div className="qd-options-list">
      <p className="qd-input-hint">
        <span className="qd-msq-hint-icon">✓</span>
        Select all correct answers
      </p>
      {options.map((opt) => {
        const checked = selected.includes(opt.id);
        return (
          <button
            key={opt.id}
            onClick={() => toggle(opt.id)}
            className={`qd-option-btn${checked ? ' qd-option-btn--selected' : ''}`}
          >
            <span className={`qd-msq-indicator${checked ? ' is-selected' : ''}`}>
              {checked && <span className="qd-msq-indicator-check">✓</span>}
            </span>
            <span className="qd-option-text">{opt.text}</span>
          </button>
        );
      })}
    </div>
  );
}

/** True / False */
function TrueFalseInput({ selected, onChange }: {
  selected: boolean | null; onChange: (v: boolean) => void;
}) {
  return (
    <div className="qd-tf-row">
      {([true, false] as const).map((val) => (
        <button
          key={String(val)}
          onClick={() => onChange(val)}
          className={`qd-tf-btn${
            selected === val ? (val ? ' qd-tf-btn--true' : ' qd-tf-btn--false') : ''
          }`}
        >
          {val ? '✓  True' : '✗  False'}
        </button>
      ))}
    </div>
  );
}

/** Short Answer */
function ShortAnswerInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Type your answer here…"
      className="qd-text-input"
    />
  );
}

/** Essay / Long Text */
function EssayInput({ value, onChange, placeholder }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  return (
    <div className="qd-textarea-wrap">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? 'Write your answer here…'}
        rows={8}
        className="qd-textarea"
      />
      <p className="qd-word-count">{words} word{words !== 1 ? 's' : ''}</p>
    </div>
  );
}

/** Numeric */
function NumericInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="qd-numeric-row">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter a number"
        className="qd-text-input"
      />
    </div>
  );
}

/** Code Editor (textarea with monospace styling) */
function CodeInput({ value, onChange, starterCode, type }: {
  value: string; onChange: (v: string) => void; starterCode?: string | null; type: string;
}) {
  const placeholder: Record<string, string> = {
    'code':            '// Write your solution here…',
    'code-completion': '// Complete the code…',
    'code-correction': '// Fix the bugs…',
    'code-review':     '// Write your review / comments…',
    'debugging':       '// Identify and fix the issue…',
    'refactoring':     '// Refactor the code…',
  };

  return (
    <div className="qd-input-group">
      {starterCode && (
        <div className="qd-code-block">
          <div className="qd-code-chrome">
            <span className="qd-code-chrome-label">Starter code</span>
          </div>
          <pre className="qd-code-starter">{starterCode}</pre>
        </div>
      )}
      <div className="qd-code-editor-wrapper">
        <div className="qd-code-chrome">
          <span className="qd-dot qd-dot-red" />
          <span className="qd-dot qd-dot-yellow" />
          <span className="qd-dot qd-dot-green" />
          <span className="qd-code-chrome-type">{TYPE_LABELS[type] ?? 'Your Answer'}</span>
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder[type] ?? '// Your answer…'}
          rows={12}
          spellCheck={false}
          className="qd-code-textarea"
        />
      </div>
    </div>
  );
}

/** Matching */
function MatchingInput({ options, selected, onChange }: {
  options: AnswerOption[];
  selected: Record<string, string>;
  onChange: (pairs: Record<string, string>) => void;
}) {
  const prompts   = options.filter(o => o.promptId != null);
  const responses = options.filter(o => o.responseId != null);
  const useHalfSplit = prompts.length === 0;
  const halfIdx   = Math.ceil(options.length / 2);
  const leftItems  = useHalfSplit ? options.slice(0, halfIdx) : prompts;
  const rightItems = useHalfSplit ? options.slice(halfIdx) : responses;
  const getKey = (item: AnswerOption) => item.promptId ?? item.id;
  const rightId  = (item: AnswerOption) => item.responseId ?? item.id;

  return (
    <div className="qd-options-list">
      <p className="qd-input-hint">Match each item on the left with the correct item on the right</p>
      <div className="qd-match-list">
        {leftItems.map((left) => (
          <div key={left.id} className="qd-match-row">
            <div className="qd-match-left">{left.text}</div>
            <span className="qd-match-arrow">→</span>
            <select
              value={selected[getKey(left)] ?? ''}
              onChange={(e) => onChange({ ...selected, [getKey(left)]: e.target.value })}
              className="qd-match-select"
            >
              <option value="">Choose a match…</option>
              {rightItems.map(res => (
                <option key={rightId(res)} value={rightId(res)}>{res.text}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Ordering */
function OrderingInput({ options, order, onChange }: {
  options: AnswerOption[]; order: string[]; onChange: (order: string[]) => void;
}) {
  const currentIds = order.length > 0 ? order : options.map(o => o.id);
  const items = currentIds.map(id => options.find(o => o.id === id)!).filter(Boolean);

  const move = useCallback((index: number, dir: -1 | 1) => {
    const next = [...currentIds];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }, [currentIds, onChange]);

  return (
    <div className="qd-input-group">
      <p className="qd-input-hint" style={{ marginBottom: '0.75rem' }}>
        Arrange items in the correct order using the arrows
      </p>
      <div className="qd-order-list">
        {items.map((item, idx) => (
          <div key={item.id} className="qd-order-item">
            <span className="qd-order-number">{idx + 1}</span>
            <span className="qd-order-text">{item.text}</span>
            <div className="qd-order-btns">
              <button
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label="Move up"
                className="qd-order-move-btn"
              >▲</button>
              <button
                onClick={() => move(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label="Move down"
                className="qd-order-move-btn"
              >▼</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Hint Panel ───────────────────────────────────────────────────────────────

function HintPanel({ hints }: { hints: Array<{ level: number; text: string }> }) {
  const [revealed, setRevealed] = useState(0);
  const sorted = [...hints].sort((a, b) => a.level - b.level);
  return (
    <div className="qd-hint-panel">
      <div className="qd-hint-header">
        <span className="qd-hint-title">
          💡 Hints
          <span className="qd-hint-count">({sorted.length} available)</span>
        </span>
        {revealed < sorted.length && (
          <button
            onClick={() => setRevealed(r => r + 1)}
            className="qd-hint-reveal-btn"
          >
            {revealed === 0 ? 'Show hint' : 'Next hint'}
          </button>
        )}
      </div>
      {revealed > 0 && (
        <div className="qd-hint-body">
          {sorted.slice(0, revealed).map((h, i) => (
            <div key={i} className="qd-hint-item">
              <span className="qd-hint-number">Hint {i + 1}</span>
              <span className="qd-hint-text">{h.text}</span>
            </div>
          ))}
        </div>
      )}
      {revealed === 0 && (
        <p className="qd-hint-placeholder">
          Stuck? Reveal hints one at a time without spoiling the answer.
        </p>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const QuestionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [question, setQuestion] = useState<Question | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [answer,   setAnswer]   = useState<AnswerState>({
    selectedId: '', selectedIds: [], boolValue: null,
    text: '', numericValue: '', matchPairs: {},
    sequence: [], code: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // ── Fetch ──
  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/api/question/${id}`);
        setQuestion(res.data.question);
      } catch (err: unknown) {
        const e = err as { response?: { status?: number } };
        setError(e?.response?.status === 404 ? 'Question not found.' : 'Failed to load question.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Pre-populate code answers with sample code starter
  useEffect(() => {
    if (question && CODE_TYPES.has(question.type) && question.sampleCode && !answer.code) {
      setAnswer(prev => ({ ...prev, code: question.sampleCode ?? '' }));
    }
  }, [question]);

  // ── Derived ──
  const qType   = question?.type ?? '';
  const diff    = question ? getDifficultyMeta(question.difficultyLevel) : null;
  const bloom   = question?.cognitiveComplexity ? BLOOM_META[question.cognitiveComplexity] : null;
  const hints   = question?.hints ?? [];
  const isEmpty = question ? isAnswerEmpty(qType, answer) : true;

  // ── Submit ──
  const handleSubmit = async () => {
    if (isEmpty || !question) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await api.post(`/api/question/${question.id}/attempt`, {
        answer,
        timeSpentSeconds: 0,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setSubmitError(
        e?.response?.data?.message || 'Failed to submit answer. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ── Render helpers ──
  const patch = (partial: Partial<AnswerState>) => setAnswer(prev => ({ ...prev, ...partial }));

  function renderAnswerInput() {
    if (!question) return null;
    const opts = question.answerOptions ?? [];

    if (qType === 'multiple-choice')
      return <MCQInput options={opts} selected={answer.selectedId ?? ''} onChange={id => patch({ selectedId: id })} />;

    if (qType === 'multiple-select')
      return <MSQInput options={opts} selected={answer.selectedIds ?? []} onChange={ids => patch({ selectedIds: ids })} />;

    if (qType === 'true-false')
      return <TrueFalseInput selected={answer.boolValue ?? null} onChange={v => patch({ boolValue: v })} />;

    if (qType === 'numeric')
      return <NumericInput value={answer.numericValue ?? ''} onChange={v => patch({ numericValue: v })} />;

    if (qType === 'matching')
      return <MatchingInput options={opts} selected={answer.matchPairs ?? {}} onChange={p => patch({ matchPairs: p })} />;

    if (qType === 'ordering')
      return <OrderingInput options={opts} order={answer.sequence ?? []} onChange={s => patch({ sequence: s })} />;

    if (CODE_TYPES.has(qType))
      return <CodeInput value={answer.code ?? ''} onChange={v => patch({ code: v })} starterCode={question.sampleCode} type={qType} />;

    if (LONG_TEXT_TYPES.has(qType)) {
      const placeholders: Record<string, string> = {
        'scenario':          'Describe your approach and reasoning…',
        'scenario-analysis': 'Analyse the scenario and explain your conclusions…',
        'system-design':     'Describe the system architecture and design decisions…',
        'interactive':       'Respond to the interactive prompt…',
        'essay':             'Write your essay response here…',
      };
      return <EssayInput value={answer.text ?? ''} onChange={v => patch({ text: v })} placeholder={placeholders[qType]} />;
    }

    // short-answer, fill-blank, and any future types
    return <ShortAnswerInput value={answer.text ?? ''} onChange={v => patch({ text: v })} />;
  }

  // ── Loading ──
  if (loading) {
    return (
      <div className="state-screen">
        <div className="state-screen-content">
          <div className="qd-spinner-lg" />
          <p className="text-secondary">Loading question…</p>
        </div>
      </div>
    );
  }

  // ── Error ──
  if (error || !question) {
    return (
      <div className="state-screen">
        <div className="state-screen-content">
          <div className="state-screen-icon">🔍</div>
          <h2 className="state-screen-title">Question Not Found</h2>
          <p className="state-screen-message">{error || 'This question does not exist.'}</p>
          <div className="state-screen-actions">
            <button onClick={() => navigate(-1)} className="btn btn-outline">← Go Back</button>
            <Link to={STUDENT_ROUTES.QUESTIONS} className="btn btn-primary">Browse Questions</Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Submitted ──
  if (submitted) {
    return (
      <div className="state-screen">
        <div className="state-screen-content state-screen-content--narrow">
          <div className="state-screen-icon--lg">🎉</div>
          <h2 className="state-screen-title">Answer Submitted!</h2>
          <p className="state-screen-message">Your response has been recorded.</p>
          <p className="state-screen-subtext">
            AI evaluation and detailed feedback will be available shortly.
          </p>
          <div className="state-screen-actions">
            <button onClick={() => navigate(-1)} className="btn btn-outline">← Back to Questions</button>
            <Link to={STUDENT_ROUTES.QUESTIONS} className="btn btn-primary">Try Another Question</Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Main ──
  const typeLabel = TYPE_LABELS[qType] ?? qType;

  return (
    <div className="qd-page">

      {/* ── Top bar ── */}
      <div className="qd-topbar">
        <div className="qd-topbar-inner">
          <button onClick={() => navigate(-1)} className="qd-back-btn">
            ← Back
          </button>
          <div className="qd-breadcrumb">
            <Link to={STUDENT_ROUTES.QUESTIONS} className="qd-breadcrumb-link">Questions</Link>
            <span>/</span>
            <span className="qd-breadcrumb-current">{question.title}</span>
          </div>
          {question.estimatedTime != null && question.estimatedTime > 0 && (
            <span className="qd-timer">
              <span>⏱️</span>
              <span>~{formatTime(question.estimatedTime)}</span>
            </span>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="qd-content">
        <div className="qd-grid">

          {/* ════════════════ LEFT: Question + Answer ════════════════ */}
          <div className="qd-main">

            {/* Question header */}
            <div className="qd-section">
              {/* Badge row */}
              <div className="qd-badge-row">
                <span className="badge-pill badge-pill-type">{typeLabel}</span>
                {diff && (
                  <span className="badge-pill-difficulty" data-tier={diff.tier}>
                    <DifficultyBars level={diff.barsLevel} tier={diff.tier} />
                    {question.proficiencyLabel ?? '—'}
                  </span>
                )}
                {bloom && (
                  <span
                    className="badge-pill badge-pill-bloom"
                    data-bloom={question.cognitiveComplexity}
                  >
                    {bloom.icon} {bloom.label}
                  </span>
                )}
                {question.partialCreditAllowed && (
                  <span className="badge-pill badge-pill-partial">Partial Credit</span>
                )}
              </div>

              {/* Title */}
              <h1 className="qd-title">{question.title}</h1>

              {/* Context */}
              {question.context && (
                <div className="qd-context-box">
                  <p className="qd-context-label">Context</p>
                  <p className="qd-context-text">{question.context}</p>
                </div>
              )}

              {/* Problem statement */}
              <div>
                <p className="qd-section-label">Question</p>
                <p className="qd-problem-text">{question.problemStatement}</p>
              </div>

              {/* Instructions */}
              {question.instructions && (
                <p className="qd-instructions">{question.instructions}</p>
              )}
            </div>

            {/* Answer input */}
            <div className="qd-section">
              <p className="qd-section-label qd-section-label--lg">Your Answer</p>
              {renderAnswerInput()}

              {/* Submit */}
              <div className="qd-submit-row">
                <button
                  onClick={handleSubmit}
                  disabled={isEmpty || submitting}
                  className="btn btn-primary qd-submit-btn"
                >
                  {submitting ? (
                    <>
                      <span className="qd-spinner" />
                      Submitting…
                    </>
                  ) : (
                    <>✦ Submit Answer</>
                  )}
                </button>
                {isEmpty && (
                  <p className="qd-empty-hint">Complete your answer to submit</p>
                )}
                {submitError && (
                  <p className="qd-submit-error">{submitError}</p>
                )}
              </div>
            </div>

            {/* Hints */}
            {hints.length > 0 && <HintPanel hints={hints} />}
          </div>

          {/* ════════════════ RIGHT: Sidebar ════════════════ */}
          <div className="qd-sidebar">

            {/* Quick info */}
            <div className="sidebar-card">
              <p className="sidebar-section-title">About this question</p>
              <dl className="qd-sidebar-dl">
                {question.targetGrade && (
                  <div className="sidebar-info-row">
                    <dt className="sidebar-info-label">🎓 Grade level</dt>
                    <dd className="sidebar-info-value">{gradeCodeToLabel(question.targetGrade)}</dd>
                  </div>
                )}
                {question.stage && (
                  <div className="sidebar-info-row">
                    <dt className="sidebar-info-label">🏫 Stage</dt>
                    <dd className="sidebar-info-value">
                      {question.stage.charAt(0) + question.stage.slice(1).toLowerCase()}
                    </dd>
                  </div>
                )}
                {question.age && (
                  <div className="sidebar-info-row">
                    <dt className="sidebar-info-label">👤 Age range</dt>
                    <dd className="sidebar-info-value">{question.age}</dd>
                  </div>
                )}
                {question.estimatedTime != null && question.estimatedTime > 0 && (
                  <div className="sidebar-info-row">
                    <dt className="sidebar-info-label">⏱️ Est. time</dt>
                    <dd className="sidebar-info-value">{formatTime(question.estimatedTime)}</dd>
                  </div>
                )}
                {question.points != null && (
                  <div className="sidebar-info-row">
                    <dt className="sidebar-info-label">🏆 Points</dt>
                    <dd className="sidebar-info-value">{question.points} pt{question.points !== 1 ? 's' : ''}</dd>
                  </div>
                )}
                <div className="sidebar-info-row">
                  <dt className="sidebar-info-label">📋 Type</dt>
                  <dd className="sidebar-info-value">{typeLabel}</dd>
                </div>
                {question.autoGradable === false && (
                  <div className="sidebar-info-row">
                    <dt className="sidebar-info-label">⚠️ Grading</dt>
                    <dd className="sidebar-info-value--warn">Manual review</dd>
                  </div>
                )}
                {hints.length > 0 && (
                  <div className="sidebar-info-row">
                    <dt className="sidebar-info-label">💡 Hints</dt>
                    <dd className="sidebar-info-value">{hints.length} available</dd>
                  </div>
                )}
                {(question.timesAttempted ?? 0) > 0 && (
                  <>
                    <hr className="sidebar-divider" />
                    <div className="sidebar-info-row">
                      <dt className="sidebar-info-label">Attempts</dt>
                      <dd className="sidebar-info-value">{question.timesAttempted}</dd>
                    </div>
                    {question.timesCorrect != null && (question.timesAttempted ?? 0) > 0 && (
                      <div className="sidebar-info-row">
                        <dt className="sidebar-info-label">Success rate</dt>
                        <dd className="sidebar-info-value">
                          {Math.round(((question.timesCorrect ?? 0) / (question.timesAttempted ?? 1)) * 100)}%
                        </dd>
                      </div>
                    )}
                  </>
                )}
              </dl>
            </div>

            {/* Proficiency / Difficulty */}
            {(diff || question.proficiencyLabel) && (
              <div className="sidebar-card">
                <p className="sidebar-section-title">Difficulty</p>
                {diff && (
                  <span
                    className="badge-pill-difficulty badge-pill-difficulty--lg"
                    data-tier={diff.tier}
                  >
                    <DifficultyBars level={diff.barsLevel} tier={diff.tier} />
                    {question.proficiencyLabel ?? '—'}
                  </span>
                )}
              </div>
            )}

            {/* Skills / Concepts */}
            {(question.relatedConcepts?.length ?? 0) > 0 && (
              <div className="sidebar-card">
                <p className="sidebar-section-title">What you'll practise</p>
                <div className="question-chips-row" style={{ marginBottom: 0 }}>
                  {question.relatedConcepts!.map((c) => (
                    <span key={c} className="chip chip-concept">{c}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Prerequisites */}
            {(question.prerequisites?.length ?? 0) > 0 && (
              <div className="sidebar-card">
                <p className="sidebar-section-title">Prerequisites</p>
                <div className="question-chips-row" style={{ marginBottom: 0 }}>
                  {question.prerequisites!.map((p) => (
                    <span key={p} className="chip chip-prereq">{p}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {(question.tags?.length ?? 0) > 0 && (
              <div className="sidebar-card">
                <p className="sidebar-section-title">Tags</p>
                <div className="question-chips-row" style={{ marginBottom: 0 }}>
                  {question.tags!.map((t) => (
                    <span key={t} className="chip chip-tag">#{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default QuestionDetail;

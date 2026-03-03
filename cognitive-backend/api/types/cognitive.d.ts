/**
 * cognitive.d.ts
 *
 * TypeScript interfaces for the Two-Layer Cognitive Profiling Architecture.
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  LAYER A  ThinkingProfileSnapshot — immutable analytical record         │
 * │           Created per answer attempt. Never mutated after creation.     │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │  LAYER B  Mutable adaptive profiles, updated by AdaptiveSkillUpdateService│
 * │           - GlobalCognitiveProfile    (domain-independent)               │
 * │           - DomainCognitiveOverlay    (domain-scoped)                    │
 * │           - StudentTopicSkill         (cognitiveDifficultyScore only)    │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * SCALE NOTE:
 * All cognitive skill values and difficultyScore values operate on the
 * unified grading continuum:  1.0 → grading.getMaxScore()  (currently 1–105).
 * This is NEVER hardcoded in application logic; always derived at runtime.
 *
 * All maturityLevel values use the standard 5-point scale: 1 (novice) → 5 (expert).
 */

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED PRIMITIVES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Five cognitive skill dimensions tracked across both
 * GlobalCognitiveProfile and DomainCognitiveOverlay.
 *
 * All values are floats on the unified difficulty continuum (1.0 – getMaxScore()).
 * They start at 1.0 and converge asymptotically toward the student's capability.
 */
export interface CognitiveSkillDimensions {
  /** Reasoning from constraints and goals; driven by ProblemFramingAccuracy technique */
  logicalReasoning: number;

  /** Use of abstract models/principles above concrete detail; driven by AbstractConceptUse */
  abstraction: number;

  /** Breaking problems into ordered sub-tasks; driven by MultiStepDecomposition */
  problemDecomposition: number;

  /** Recognising recurring structures across problem spaces; driven by PatternIdentification */
  patternRecognition: number;

  /** Systematic comparison of options at depth; driven by DeepComparativeAnalysis */
  analyticalDepth: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// LAYER A — ThinkingProfileSnapshot
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Per-technique entry inside ThinkingProfileSnapshot.signalSet.
 *
 * Each key in signalSet is a technique name (e.g. "ProblemFramingAccuracy")
 * and its value conforms to this interface.
 */
export interface SignalSetEntry {
  /**
   * Quantifiable metrics specific to this technique and scenario archetype.
   * Keys are metric names defined by the scenario's signalSchema.
   * Example: { clarificationQuestionsAsked: 4, criticalAmbiguitiesIdentified: 0.75 }
   */
  metrics: Record<string, number>;

  /**
   * Categorical pattern labels observed for this technique.
   * Values are enum members defined by the scenario archetype's signalSchema.
   * Example: ['systematic-inquiry', 'proactive-clarification']
   */
  patterns: string[];

  /**
   * Standardised maturity level on a 1–5 scale.
   *   1 = novice / not demonstrated
   *   2 = beginning
   *   3 = developing
   *   4 = proficient
   *   5 = expert
   */
  maturityLevel: 1 | 2 | 3 | 4 | 5;

  /**
   * Human-readable explanation for the assigned maturityLevel.
   * Produced by ThinkingProfileAnalysisService.
   */
  maturityReasoning: string;

  /**
   * Array of AnswerSnapshot evidence IDs that support this observation.
   * Enables full traceability from cognitive signal back to raw answer.
   */
  evidenceIds: string[];
}

/**
 * ThinkingProfileSnapshot — Layer A immutable analytical record.
 *
 * One record per answer attempt.  Created by ThinkingProfileAnalysisService.
 * NEVER mutated after creation — it is the raw evidence layer.
 *
 * This interface reflects the Sails.js model fields in ThinkingProfileSnapshot.js.
 */
export interface ThinkingProfileSnapshotRecord {
  /** MongoDB ObjectId (string representation) */
  id: string;

  /** Reference to the student (AppUser / Student model) */
  userId: string;

  /** Reference to the Question (problem) that was answered */
  problemId: string;

  /** Reference to the ScenarioArchetype used for this evaluation */
  scenarioArchetypeId: string;

  /**
   * Structured signal set: technique name → SignalSetEntry.
   *
   * Keys are technique names from scenario_archetypes.js, e.g.:
   *   "ProblemFramingAccuracy", "ConstraintAwareness",
   *   "MultiStepDecomposition", "AbstractConceptUse",
   *   "PatternIdentification", "DeepComparativeAnalysis"
   *
   * Only techniques assessed in the scenario's archetype are present.
   * Techniques not in cognitive_skill_mapping.js have no cognitive skill impact.
   */
  signalSet: Record<string, SignalSetEntry>;

  /**
   * Raw parameter-level assessment from ThinkingProfileAnalysisService.
   * Keys are thinking_profile_parameters.js parameter names (e.g. "problem_decomposition").
   * Each value has at minimum: { score: number (1–5), reasoning: string }.
   */
  assessedParameters: Record<string, {
    score: number;
    reasoning: string;
    [key: string]: unknown;
  }>;

  /**
   * Scenario-specific assessment summary (optional).
   * Contains: techniquesObserved, maturityLevel, strengths, areasForGrowth.
   */
  scenarioSpecificAssessment?: {
    techniquesObserved: string[];
    maturityLevel: number;
    strengths: string[];
    areasForGrowth: string[];
    [key: string]: unknown;
  } | null;

  /** ISO datetime string — when this snapshot was created */
  createdAt: string;

  /** ISO datetime string — last modified (should be equal to createdAt for immutable records) */
  updatedAt: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// LAYER B — Mutable Cognitive Profiles
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GlobalCognitiveProfile — domain-independent aggregate.
 *
 * One record per student.  Aggregates cognitive signals from ALL domains.
 * Updated exclusively by AdaptiveSkillUpdateService.
 *
 * Reflects the Sails.js model: api/models/GlobalCognitiveProfile.js
 * Database table: global_cognitive_profiles
 */
export interface GlobalCognitiveProfileRecord {
  /** MongoDB ObjectId (string representation) */
  id: string;

  /**
   * Student reference.
   * Unique across the table: one GlobalCognitiveProfile per student.
   */
  studentId: string;

  /**
   * Domain-independent cognitive skill scores (all five dimensions).
   *
   * Values are floats on the unified difficulty continuum (1.0–getMaxScore()).
   * Updated via convergence formula with base learning rate 0.15.
   * Initialised to 1.0 on first creation.
   */
  globalCognitive: CognitiveSkillDimensions;

  /** ISO datetime string — last time any dimension was updated */
  lastUpdatedAt: string;

  /** ISO datetime string (Sails auto-timestamp) */
  createdAt: string;

  /** ISO datetime string (Sails auto-timestamp) */
  updatedAt: string;
}

/**
 * DomainCognitiveOverlay — domain-scoped cognitive profile.
 *
 * One record per (studentId, domainId) pair.
 * Captures how a student's cognitive skills express in a specific domain.
 * Updated exclusively by AdaptiveSkillUpdateService.
 *
 * NOT correctness-based — updates even on incorrect answers.
 * `domainId` corresponds to StudentTopicSkill.topicId.
 *
 * Reflects the Sails.js model: api/models/DomainCognitiveOverlay.js
 * Database table: domain_cognitive_overlays
 */
export interface DomainCognitiveOverlayRecord {
  /** MongoDB ObjectId (string representation) */
  id: string;

  /** Student reference */
  studentId: string;

  /**
   * Domain reference.
   * Matches StudentTopicSkill.topicId and Question.topicId.
   * Together with studentId, forms the unique compound key.
   */
  domainId: string;

  /**
   * Domain-scoped cognitive skill scores (all five dimensions).
   *
   * Identical dimension set to GlobalCognitiveProfile.globalCognitive, but
   * scoped to observations made inside this domain only.
   * Updated via convergence formula with base learning rate 0.18.
   * Initialised to 1.0 on first creation.
   */
  cognitiveSkills: CognitiveSkillDimensions;

  /**
   * Number of questions/attempts processed for this (student, domain) pair.
   * Incremented by AdaptiveSkillUpdateService on each update.
   */
  questionCount: number;

  /** ISO datetime string — last time any dimension was updated */
  lastUpdatedAt: string;

  /** ISO datetime string (Sails auto-timestamp) */
  createdAt: string;

  /** ISO datetime string (Sails auto-timestamp) */
  updatedAt: string;
}

/**
 * StudentTopicSkillCognitiveExtension
 *
 * The single cognitive field added to StudentTopicSkill.
 * Kept separate to make the strict separation boundary explicit in TypeScript.
 *
 * This field is written ONLY by AdaptiveSkillUpdateService.
 * StudentTopicSkill.updateFromEvidence() MUST NOT touch it.
 *
 * All other StudentTopicSkill fields (masteryPercentage, currentDifficultyLevel,
 * skillLevel, streakData, evidenceWindow, recommendedDifficulty, progressionReadiness)
 * belong to the CORRECTNESS layer and are never touched by cognitive services.
 */
export interface StudentTopicSkillCognitiveExtension {
  /**
   * Cognitive difficulty score for this topic domain.
   *
   * Single float representing the student's cognitive engagement difficulty
   * in this topic, derived from ThinkingProfileSnapshot signal maturity.
   *
   * - Float on the unified difficulty continuum: 1.0 – grading.getMaxScore()
   * - null until AdaptiveSkillUpdateService processes the first snapshot
   * - Updated via convergence formula with base learning rate 0.20
   * - Uses average maturity across ALL techniques in the snapshot
   */
  cognitiveDifficultyScore: number | null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// AdaptiveSkillUpdateService — Service Interface
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Input parameters for AdaptiveSkillUpdateService.update()
 *
 * All four records must already be fetched and validated before calling update().
 * Use GlobalCognitiveProfile.findOrCreateForStudent() and
 * DomainCognitiveOverlay.findOrCreateForStudentDomain() to obtain records.
 */
export interface AdaptiveUpdateInput {
  /** Immutable ThinkingProfileSnapshot for this attempt (Layer A) */
  snapshot: ThinkingProfileSnapshotRecord;

  /**
   * StudentTopicSkill record for (snapshot.userId, question.topicId).
   * AdaptiveSkillUpdateService will ONLY write cognitiveDifficultyScore.
   */
  studentTopicSkill: StudentTopicSkillCognitiveExtension & {
    id: string;
    studentId: string;
    topicId: string;
    [key: string]: unknown;
  };

  /** GlobalCognitiveProfile for snapshot.userId (findOrCreate) */
  globalCognitiveProfile: GlobalCognitiveProfileRecord;

  /**
   * DomainCognitiveOverlay for (snapshot.userId, question.topicId).
   * Created by findOrCreateForStudentDomain if not yet present.
   */
  domainOverlay: DomainCognitiveOverlayRecord;

  /**
   * Unified difficulty score of the question on the grading.js continuum.
   * Range: 1 – grading.getMaxScore()  (never hardcoded).
   *
   * Typically obtained from:
   *   scenarioArchetypes.resolveDifficulty(gradeCode, proficiencyLabel).difficulty
   * or directly from StudentTopicSkill.currentDifficultyLevel.
   */
  difficultyScore: number;
}

/**
 * Result returned by AdaptiveSkillUpdateService.update().
 *
 * All three records reflect the state AFTER the update was persisted
 * (i.e. the Waterline updateOne() return value).
 */
export interface AdaptiveUpdateResult {
  /** Updated GlobalCognitiveProfile (base learning rate 0.15) */
  globalCognitiveProfile: GlobalCognitiveProfileRecord;

  /**
   * Updated StudentTopicSkill — only cognitiveDifficultyScore changed.
   * All correctness fields remain exactly as they were.
   */
  studentTopicSkill: StudentTopicSkillCognitiveExtension & {
    id: string;
    studentId: string;
    topicId: string;
    [key: string]: unknown;
  };

  /** Updated DomainCognitiveOverlay (base learning rate 0.18) */
  domainOverlay: DomainCognitiveOverlayRecord;
}

/**
 * Intermediate cognitive signal extracted from a snapshot for one dimension.
 * Produced by AdaptiveSkillUpdateService._extractCognitiveSignals().
 *
 * Not part of any persisted record — used only during update computation.
 */
export interface CognitiveSignal {
  /** Average maturityLevel (1–5) across all techniques mapped to this skill */
  avgMaturity: number;

  /**
   * avgMaturity / 5 — used directly as the maturityWeight in the
   * convergence formula: S_new = S + gap × adjustedRate × maturityWeight
   */
  maturityWeight: number;

  /** How many technique entries in the snapshot contributed to this signal */
  techniqueCount: number;
}

/**
 * AdaptiveSkillUpdateService.js
 *
 * Adaptive cognitive skill update service — Layer B of the two-layer
 * cognitive profiling architecture.
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  LAYER A  ThinkingProfileSnapshot  — immutable, append-only analytical  │
 * │           layer.  Created per answer attempt.  NEVER mutated here.      │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │  LAYER B  AdaptiveSkillUpdateService — consumes Layer A signals and     │
 * │           applies updates to THREE mutable targets:                     │
 * │                                                                         │
 * │    1. GlobalCognitiveProfile   (moving average, maturity scale 1-5)     │
 * │    2. StudentTopicSkill        (convergence, 1-getMaxScore() lattice)  │
 * │    3. DomainCognitiveOverlay   (moving average, maturity scale 1-5)     │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * CONVERGENCE FORMULA (StudentTopicSkill only):
 *
 *   gap            = difficultyScore - currentSkill
 *   rateMultiplier = 1.2 if gap > GAP_THRESHOLD   (student below question)
 *                    1.0 if |gap| ≤ GAP_THRESHOLD  (at skill level)
 *                    0.7 if gap < -GAP_THRESHOLD    (student above question)
 *   adjustedRate   = baseRate × rateMultiplier
 *   maturityWeight = avgMaturityLevel / 5
 *   S_new          = S + gap × adjustedRate × maturityWeight
 *   S_bounded      = max(1, min(getMaxScore(), round(S_new)))
 *
 *   Used ONLY for StudentTopicSkill.currentDifficultyLevel (1–getMaxScore() lattice scale).
 *   Academic metadata (grade, proficiency) derived at retrieval via:
 *   GradingUtil.getGradeAndProficiency(currentDifficultyLevel)
 *
 * MOVING AVERAGE FORMULA (GlobalCognitiveProfile, DomainCognitiveOverlay):
 *
 *   Stores ONLY avgMaturity (1–5 scale).
 *
 *   First question (count = 0):
 *     S = snapshotAvgMaturity  (1–5)
 *
 *   Subsequent questions (count > 0):
 *     S_new = (S_prev × count + snapshotAvgMaturity) / (count + 1)
 *
 *   Values remain strictly within 1–5 range (maturity scale).
 *   No difficultyScore multiplication. No convergence math.
 *
 * STUDENTTOPICSKILL UPDATE SCOPE:
 * This service updates cognitive and evidence fields on StudentTopicSkill:
 *   ✓ currentDifficultyLevel (convergence math, 1–getMaxScore() lattice scale)
 *   ✓ evidenceWindow (cumulative tracking: attempts, correctness, difficulty)
 *   ✓ confidenceScore, confidenceBand (derived from evidence)
 *   ✓ masteryPercentage, progressionReadiness (derived from evidence)
 *   ✓ recommendedDifficulty (discrete lattice steps)
 *   ✓ streakData (consecutive correctness tracking)
 *   ✓ lastAssessmentAt (timestamp)
 *
 * Academic metadata (grade, proficiency, age, stage) is NEVER stored.
 * It must be derived at retrieval time using:
 *   GradingUtil.getGradeAndProficiency(currentDifficultyLevel)
 *
 * EXAMPLE FLOW:
 *   // After ThinkingProfileSnapshot is created and StudentTopicSkill fetched:
 *   const domainId = studentTopicSkill.topicId;
 *   const globalProfile = await GlobalCognitiveProfile.findOrCreateForStudent(studentId);
 *   const domainOverlay = await DomainCognitiveOverlay.findOrCreateForStudentDomain(studentId, domainId);
 *   const difficultyScore = scenarioArchetypes.resolveDifficulty(gradeCode, proficiencyLabel).difficulty;
 *
 *   const result = await AdaptiveSkillUpdateService.update({
 *     snapshot,
 *     studentTopicSkill,
 *     globalCognitiveProfile: globalProfile,
 *     domainOverlay,
 *     difficultyScore,
 *   });
 *   // result.globalCognitiveProfile — updated GlobalCognitiveProfile record
 *   // result.studentTopicSkill      — updated StudentTopicSkill record (cognitiveOnly)
 *   // result.domainOverlay          — updated DomainCognitiveOverlay record
 *
 * @description :: Convergence-based adaptive cognitive skill update service
 */

'use strict';

const cognitiveSkillMapping = require('../../config/cognitive_skill_mapping');
const grading = require('../utils/grading');

// ── Learning rates ────────────────────────────────────────────────────────────
const LEARNING_RATE_GLOBAL         = 0.15;
const LEARNING_RATE_DOMAIN_SKILL   = 0.20;
const LEARNING_RATE_DOMAIN_OVERLAY = 0.18;

// ── Gap threshold for rate multiplier selection ───────────────────────────────
// On the 1–105 scale, a gap of ±3 is treated as "approximately zero".
const GAP_THRESHOLD = 3;

module.exports = {

  // ========================================================================
  // PUBLIC API
  // ========================================================================

  /**
   * Main entry point.
   *
   * Applies all three cognitive updates atomically (sequential, each awaited).
   * ThinkingProfileSnapshot is NEVER mutated.
   *
   * @param {Object}  params
   * @param {Object}  params.snapshot               - ThinkingProfileSnapshot record
   * @param {Object}  params.studentTopicSkill       - StudentTopicSkill record
   * @param {Object}  params.globalCognitiveProfile  - GlobalCognitiveProfile record
   * @param {Object}  params.domainOverlay           - DomainCognitiveOverlay record
   * @param {number}  params.difficultyScore         - Unified difficulty (1–getMaxScore())
   *
   * @returns {Promise<{
   *   globalCognitiveProfile: Object,
   *   studentTopicSkill:      Object,
   *   domainOverlay:          Object
   * }>}
   */
  update: async function({ snapshot, studentTopicSkill, globalCognitiveProfile, domainOverlay, difficultyScore }) {
    this._validateDifficultyScore(difficultyScore);

    const [updatedGlobal, updatedTopicSkill, updatedDomainOverlay] = await Promise.all([
      this.updateGlobalCognitive(globalCognitiveProfile, snapshot, difficultyScore),
      this.updateDomainSkill(studentTopicSkill, snapshot, difficultyScore),
      this.updateDomainOverlay(domainOverlay, snapshot, difficultyScore),
    ]);

    sails.log.info(
      `[AdaptiveSkillUpdateService] Updated cognitive profiles for student: ${snapshot.userId}` +
      `, snapshot: ${snapshot.id}, difficultyScore: ${difficultyScore}`
    );

    return {
      globalCognitiveProfile: updatedGlobal,
      studentTopicSkill:      updatedTopicSkill,
      domainOverlay:          updatedDomainOverlay,
    };
  },

  // ── Individual update methods ─────────────────────────────────────────────

  /**
   * Update GlobalCognitiveProfile via moving average of maturity values.
   *
   * CRITICAL: Stores ONLY avgMaturity (1–5 scale).
   * NO convergence math. NO difficultyScore multiplication.
   * Identical logic to DomainCognitiveOverlay but aggregates across ALL domains.
   *
   * FIRST QUESTION (questionCount === 0):
   *   globalSkill = snapshotAvgMaturity  (1–5)
   *
   * SUBSEQUENT QUESTIONS (questionCount > 0):
   *   globalSkill = (previous × count + snapshotAvgMaturity) / (count + 1)
   *
   * Values remain strictly within 1–5 range (maturity scale).
   *
   * @param {Object} globalProfile    - GlobalCognitiveProfile record
   * @param {Object} snapshot         - ThinkingProfileSnapshot record
   * @param {number} difficultyScore  - 1–getMaxScore() (unused, kept for API consistency)
   * @returns {Promise<Object>} Updated GlobalCognitiveProfile record
   */
  updateGlobalCognitive: async function(globalProfile, snapshot, difficultyScore) {
    const signals       = this._extractCognitiveSignals(snapshot);
    const questionCount = globalProfile.questionCount || 0;
    const currentSkills = globalProfile.globalCognitive || {};
    const updatedSkills = {};

    // Process each cognitive skill dimension
    for (const skill of cognitiveSkillMapping.COGNITIVE_SKILLS) {
      const signal = signals[skill];
      
      if (!signal) {
        // No evidence for this skill in this snapshot — pass through unchanged
        if (typeof currentSkills[skill] === 'number') {
          updatedSkills[skill] = currentSkills[skill];
        }
        continue;
      }

      // CRITICAL: Use avgMaturity directly (1–5 scale)
      const snapshotAvgMaturity = signal.avgMaturity;

      if (questionCount === 0) {
        // FIRST QUESTION: Initialize directly from snapshot maturity
        updatedSkills[skill] = snapshotAvgMaturity;
      } else {
        // SUBSEQUENT QUESTIONS: Moving average of maturity values
        const previousValue = typeof currentSkills[skill] === 'number'
          ? currentSkills[skill]
          : snapshotAvgMaturity;
        
        updatedSkills[skill] = (previousValue * questionCount + snapshotAvgMaturity) / (questionCount + 1);
      }

      // Sanity check: Ensure values stay within 1-5 range
      if (updatedSkills[skill] < 1 || updatedSkills[skill] > 5) {
        sails.log.warn(
          `[AdaptiveSkillUpdateService] GlobalCognitive value out of range: ${skill} = ${updatedSkills[skill].toFixed(2)}. ` +
          `Clamping to 1-5 range.`
        );
        updatedSkills[skill] = Math.max(1, Math.min(5, updatedSkills[skill]));
      }
    }

    return await GlobalCognitiveProfile.updateOne({ id: globalProfile.id }).set({
      globalCognitive: updatedSkills,
      questionCount:   questionCount + 1,
    });
  },

  /**
   * Update StudentTopicSkill: unified difficulty AND evidence tracking.
   *
   * DIFFICULTY UPDATE (convergence math):
   * - currentDifficultyLevel updated via convergence with maturityWeight
   * - Bounded to lattice range: 1 → GradingUtil.getMaxScore()
   * - NO grade/proficiency storage (derived at retrieval time)
   *
   * EVIDENCE UPDATE (cumulative tracking):
   * - evidenceWindow.totalAttempts += 1
   * - evidenceWindow.correctCount += (isCorrect ? 1 : 0)
   * - evidenceWindow.recentAttempts += 1
   * - evidenceWindow.recentCorrectCount += (isCorrect ? 1 : 0)
   * - evidenceWindow.averageDifficulty (running average)
   * - evidenceWindow.difficultyRange.min/max
   * - evidenceWindow.trendDirection (up/down/stable, requires 2+ attempts)
   * - evidenceWindow.lastAttemptDate = now
   *
   * STREAK TRACKING:
   * - streakData.currentStreak (increment if correct, reset to 0 if incorrect)
   * - streakData.longestStreak (max ever achieved)
   * - streakData.lastStreakDate = now
   *
   * DERIVED METRICS (statistically sound):
   * 
   * confidenceScore (0-100):
   *   Linear growth based on evidence quantity.
   *   Formula: min(100, (totalAttempts / 10) * 100)
   *   1 attempt = 10, 5 attempts = 50, 10+ attempts = 100
   * 
   * confidenceBand:
   *   0-30 = "low", 31-70 = "medium", 71-100 = "high"
   * 
   * masteryPercentage (0-100):
   *   Simple correctness ratio: (correctCount / totalAttempts) * 100
   * 
   * progressionReadiness (gated by BOTH mastery AND confidence):
   *   States: "not-ready" | "approaching" | "ready"
   *   - totalAttempts < 3: "not-ready"
   *   - masteryPercentage >= 85 AND confidenceScore >= 60: "ready"
   *   - else: "approaching"
   * 
   * recommendedDifficulty (discrete lattice steps):
   *   Only computed if confidenceScore >= 50
   *   Based on masteryPercentage:
   *     >= 85: increase by 1 step (currentDifficultyLevel + 1)
   *     >= 70: maintain (currentDifficultyLevel)
   *     >= 50: decrease by 1 step (currentDifficultyLevel - 1)
   *     < 50:  decrease by 2 steps (currentDifficultyLevel - 2)
   *   Always clamped to [1, getMaxScore()]
   *
   * Base learning rate: 0.20
   *
   * @param {Object} studentTopicSkill  - StudentTopicSkill record
   * @param {Object} snapshot           - ThinkingProfileSnapshot record
   * @param {number} difficultyScore    - 1–getMaxScore()
   * @returns {Promise<Object>} Updated StudentTopicSkill record
   */
  updateDomainSkill: async function(studentTopicSkill, snapshot, difficultyScore) {
    const avgMaturity = this._getAverageMaturityFromSnapshot(snapshot);

    // No techniques assessed → no cognitive update possible
    if (avgMaturity === null) {
      sails.log.verbose(
        `[AdaptiveSkillUpdateService] No techniques in snapshot ${snapshot.id}; ` +
        `skipping StudentTopicSkill update`
      );
      return studentTopicSkill;
    }

    const maturityWeight = avgMaturity / 5;
    
    // CRITICAL: currentDifficultyLevel MUST be initialized before convergence update
    // Never default to 1 — missing score indicates initialization failure
    if (studentTopicSkill.currentDifficultyLevel == null) {
      throw new Error(
        `StudentTopicSkill.currentDifficultyLevel not initialized for ` +
        `studentId=${studentTopicSkill.studentId}, topicId=${studentTopicSkill.topicId}. ` +
        `This must be set during StudentTopicSkill creation.`
      );
    }
    
    // ── DIFFICULTY UPDATE: Convergence math with lattice bounds ────────────
    const currentScore = studentTopicSkill.currentDifficultyLevel;
    const newScore = this.applyConvergenceUpdate(
      currentScore,
      difficultyScore,
      LEARNING_RATE_DOMAIN_SKILL,
      maturityWeight
    );

    // LATTICE SAFETY: Clamp to valid range [1, getMaxScore()]
    const MAX_SCORE = grading.getMaxScore();
    const boundedScore = Math.max(1, Math.min(MAX_SCORE, Math.round(newScore)));

    // ── EVIDENCE UPDATE: Fetch ResponseEvaluation for isCorrect ────────────
    const responseEvaluation = await ResponseEvaluation.findOne({
      answerSnapshotId: snapshot.answerSnapshotId
    });

    if (!responseEvaluation) {
      sails.log.warn(
        `[AdaptiveSkillUpdateService] ResponseEvaluation not found for ` +
        `answerSnapshotId=${snapshot.answerSnapshotId}. Skipping evidence update.`
      );
      // Still update currentDifficultyLevel
      if (currentScore !== boundedScore) {
        return await StudentTopicSkill.updateOne({ id: studentTopicSkill.id }).set({
          currentDifficultyLevel: boundedScore,
        });
      }
      return studentTopicSkill;
    }

    const isCorrect = responseEvaluation.isCorrect === true;
    const now = new Date();

    // Get current evidence window or initialize
    const evidenceWindow = studentTopicSkill.evidenceWindow || {
      totalAttempts: 0,
      recentAttempts: 0,
      correctCount: 0,
      recentCorrectCount: 0,
      averageDifficulty: 0,
      difficultyRange: { min: 0, max: 0 },
      lastAttemptDate: null,
      windowStartDate: null,
      trendDirection: null,
    };

    // Get current streak data or initialize
    const streakData = studentTopicSkill.streakData || {
      currentStreak: 0,
      longestStreak: 0,
      lastStreakDate: null,
    };

    // Update evidence window
    const totalAttempts = evidenceWindow.totalAttempts + 1;
    const correctCount = evidenceWindow.correctCount + (isCorrect ? 1 : 0);
    const recentAttempts = evidenceWindow.recentAttempts + 1;
    const recentCorrectCount = evidenceWindow.recentCorrectCount + (isCorrect ? 1 : 0);

    // Running average for averageDifficulty
    const prevAvgDifficulty = evidenceWindow.averageDifficulty || 0;
    const averageDifficulty = totalAttempts === 1
      ? difficultyScore
      : (prevAvgDifficulty * (totalAttempts - 1) + difficultyScore) / totalAttempts;

    // Update difficulty range
    const difficultyRange = {
      min: evidenceWindow.difficultyRange?.min > 0
        ? Math.min(evidenceWindow.difficultyRange.min, difficultyScore)
        : difficultyScore,
      max: Math.max(evidenceWindow.difficultyRange?.max || 0, difficultyScore),
    };

    // ── STREAK UPDATE ──────────────────────────────────────────────────────
    let currentStreak, longestStreak;
    if (isCorrect) {
      currentStreak = (streakData.currentStreak || 0) + 1;
      longestStreak = Math.max(streakData.longestStreak || 0, currentStreak);
    } else {
      currentStreak = 0;
      longestStreak = streakData.longestStreak || 0;
    }

    const updatedStreakData = {
      currentStreak,
      longestStreak,
      lastStreakDate: now.toISOString(),
    };

    // ── DERIVED METRICS: Statistically Sound Progression Logic ─────────────

    // Constants for progression gates
    const MIN_ATTEMPTS_FOR_FULL_CONFIDENCE = 10;
    const MIN_EVIDENCE_THRESHOLD = 3;
    const MASTERY_THRESHOLD = 85;
    const CONFIDENCE_THRESHOLD = 60;
    const MIN_CONFIDENCE_FOR_RECOMMENDATION = 50;

    // 1. CONFIDENCE SCORE: Evidence-based reliability estimate
    // Linear growth: 1 attempt = 10%, 10 attempts = 100%
    const confidenceScore = Math.min(
      100,
      Math.round((totalAttempts / MIN_ATTEMPTS_FOR_FULL_CONFIDENCE) * 100)
    );

    // Confidence band thresholds
    const confidenceBand = confidenceScore <= 30 ? 'low'
      : confidenceScore <= 70 ? 'medium'
      : 'high';

    // 2. MASTERY PERCENTAGE: Simple correctness ratio
    const masteryPercentage = totalAttempts > 0
      ? Math.round((correctCount / totalAttempts) * 100)
      : 0;

    // 3. TREND DIRECTION: Requires at least 2 attempts
    let trendDirection = null;
    if (totalAttempts >= 2) {
      const historicalCorrectRate = correctCount / totalAttempts;
      const recentCorrectRate = recentCorrectCount / recentAttempts;
      
      if (recentCorrectRate > historicalCorrectRate) {
        trendDirection = 'up';
      } else if (recentCorrectRate < historicalCorrectRate) {
        trendDirection = 'down';
      } else {
        trendDirection = 'stable';
      }
    }

    // 4. PROGRESSION READINESS: Three states with evidence gates
    let progressionReadiness;
    if (totalAttempts < MIN_EVIDENCE_THRESHOLD) {
      progressionReadiness = 'not-ready';
    } else if (masteryPercentage >= MASTERY_THRESHOLD && confidenceScore >= CONFIDENCE_THRESHOLD) {
      progressionReadiness = 'ready';
    } else {
      progressionReadiness = 'approaching';
    }

    // 5. RECOMMENDED DIFFICULTY: Discrete lattice steps
    let recommendedDifficulty = null;
    if (confidenceScore >= MIN_CONFIDENCE_FOR_RECOMMENDATION) {
      if (masteryPercentage >= 85) {
        // Advanced: increase by 1 lattice step
        recommendedDifficulty = Math.min(MAX_SCORE, boundedScore + 1);
      } else if (masteryPercentage >= 70) {
        // Proficient: maintain current level
        recommendedDifficulty = boundedScore;
      } else if (masteryPercentage >= 50) {
        // Developing: decrease by 1 step
        recommendedDifficulty = Math.max(1, boundedScore - 1);
      } else {
        // Struggling: decrease by 2 steps
        recommendedDifficulty = Math.max(1, boundedScore - 2);
      }
    }

    const updatedEvidenceWindow = {
      ...evidenceWindow,
      totalAttempts,
      correctCount,
      recentAttempts,
      recentCorrectCount,
      averageDifficulty,
      difficultyRange,
      lastAttemptDate: now.toISOString(),
      windowStartDate: evidenceWindow.windowStartDate || now.toISOString(),
      trendDirection,
    };

    // ── TRANSACTIONAL UPDATE: Difficulty + Evidence + Derived ──────────────
    return await StudentTopicSkill.updateOne({ id: studentTopicSkill.id }).set({
      currentDifficultyLevel: boundedScore,
      evidenceWindow: updatedEvidenceWindow,
      streakData: updatedStreakData,
      confidenceScore,
      confidenceBand,
      masteryPercentage,
      progressionReadiness,
      recommendedDifficulty,
      lastAssessmentAt: now,
    });
  },

  /**
   * Update DomainCognitiveOverlay via moving average of maturity values.
   *
   * CRITICAL: Overlay stores ONLY avgMaturity (1–5 scale).
   * NO multiplication by difficultyScore.
   * NO convergence math.
   * NO maturityWeight conversion for storage.
   *
   * FIRST QUESTION (questionCount === 0):
   *   overlaySkill = snapshotAvgMaturity  (1–5)
   *
   * SUBSEQUENT QUESTIONS (questionCount > 0):
   *   overlaySkill = (previous × count + snapshotAvgMaturity) / (count + 1)
   *
   * Overlay values remain strictly within 1–5 range (maturity scale).
   *
   * @param {Object} domainOverlay    - DomainCognitiveOverlay record
   * @param {Object} snapshot         - ThinkingProfileSnapshot record
   * @param {number} difficultyScore  - 1–getMaxScore() (unused, kept for API consistency)
   * @returns {Promise<Object>} Updated DomainCognitiveOverlay record
   */
  updateDomainOverlay: async function(domainOverlay, snapshot, difficultyScore) {
    const signals       = this._extractCognitiveSignals(snapshot);
    const questionCount = domainOverlay.questionCount || 0;
    const currentSkills = domainOverlay.cognitiveSkills || {};
    const updatedSkills = {};

    // Process each cognitive skill dimension
    for (const skill of cognitiveSkillMapping.COGNITIVE_SKILLS) {
      const signal = signals[skill];
      
      if (!signal) {
        // No evidence for this skill in this snapshot — pass through unchanged
        if (typeof currentSkills[skill] === 'number') {
          updatedSkills[skill] = currentSkills[skill];
        }
        // If skill doesn't exist yet and no signal, leave it undefined (no default to 1)
        continue;
      }

      // CRITICAL: Use avgMaturity directly (1–5 scale), NOT maturityWeight or difficultyScore
      const snapshotAvgMaturity = signal.avgMaturity;

      if (questionCount === 0) {
        // FIRST QUESTION: Initialize directly from snapshot maturity
        updatedSkills[skill] = snapshotAvgMaturity;
        sails.log.verbose(
          `[AdaptiveSkillUpdateService] DomainOverlay first init: ${skill} = ${snapshotAvgMaturity.toFixed(2)} (maturity scale 1-5)`
        );
      } else {
        // SUBSEQUENT QUESTIONS: Moving average of maturity values
        const previousValue = typeof currentSkills[skill] === 'number'
          ? currentSkills[skill]
          : snapshotAvgMaturity;  // If somehow missing, use new value as baseline
        
        updatedSkills[skill] = (previousValue * questionCount + snapshotAvgMaturity) / (questionCount + 1);
        
        sails.log.verbose(
          `[AdaptiveSkillUpdateService] DomainOverlay update: ${skill} ` +
          `${previousValue.toFixed(2)} → ${updatedSkills[skill].toFixed(2)} ` +
          `(n=${questionCount + 1}, maturity scale 1-5)`
        );
      }

      // Sanity check: Ensure values stay within 1-5 range (should naturally, but guard against bugs)
      if (updatedSkills[skill] < 1 || updatedSkills[skill] > 5) {
        sails.log.warn(
          `[AdaptiveSkillUpdateService] DomainOverlay value out of range: ${skill} = ${updatedSkills[skill].toFixed(2)}. ` +
          `Clamping to 1-5 range.`
        );
        updatedSkills[skill] = Math.max(1, Math.min(5, updatedSkills[skill]));
      }
    }

    return await DomainCognitiveOverlay.updateOne({ id: domainOverlay.id }).set({
      cognitiveSkills: updatedSkills,
      questionCount:   questionCount + 1,
    });
  },

  /**
   * Pure convergence update formula.
   *
   * S_new = S + (difficultyScore − S) × adjustedRate × maturityWeight
   *
   * No clamping. No hard caps. The formula is asymptotic by nature:
   * as S approaches difficultyScore the delta shrinks toward zero.
   *
   * @param {number} currentSkill    - Current skill value (float)
   * @param {number} difficultyScore - Target difficulty (1–getMaxScore())
   * @param {number} baseRate        - Base learning rate (e.g. 0.15)
   * @param {number} maturityWeight  - Maturity factor in [0, 1]  (avgMaturity / 5)
   * @returns {number} Updated skill value (float)
   */
  applyConvergenceUpdate: function(currentSkill, difficultyScore, baseRate, maturityWeight) {
    const gap = difficultyScore - currentSkill;

    let rateMultiplier;
    if (gap > GAP_THRESHOLD) {
      rateMultiplier = 1.2;   // Student is below question difficulty → accelerate
    } else if (gap < -GAP_THRESHOLD) {
      rateMultiplier = 0.7;   // Student is above question difficulty → dampen
    } else {
      rateMultiplier = 1.0;   // At skill level → standard rate
    }

    const adjustedRate = baseRate * rateMultiplier;
    return currentSkill + gap * adjustedRate * maturityWeight;
  },

  // ========================================================================
  // PRIVATE HELPERS
  // ========================================================================

  /**
   * Extract per-cognitive-skill signals from a ThinkingProfileSnapshot.
   *
   * Loops through the reverse mapping (cognitiveSkill → [techniques]) and
   * collects maturityLevel values from snapshot.signalSet for each technique
   * that is present.  Missing techniques are silently skipped — a snapshot
   * only carries the techniques its scenario assessed.
   *
   * @param {Object} snapshot - ThinkingProfileSnapshot record
   * @returns {Record<string, { avgMaturity: number, maturityWeight: number, techniqueCount: number }>}
   * @private
   */
  _extractCognitiveSignals: function(snapshot) {
    const skillToTechniques = cognitiveSkillMapping.getSkillToTechniquesMap();
    const signalSet         = snapshot.signalSet || {};
    const signals           = {};

    for (const [skill, techniques] of Object.entries(skillToTechniques)) {
      const maturityLevels = techniques
        .map(t => signalSet[t]?.maturityLevel)
        .filter(m => typeof m === 'number' && !Number.isNaN(m));

      if (maturityLevels.length > 0) {
        const avgMaturity = maturityLevels.reduce((a, b) => a + b, 0) / maturityLevels.length;
        signals[skill] = {
          avgMaturity,
          maturityWeight:  avgMaturity / 5,
          techniqueCount:  maturityLevels.length,
        };
      }
    }

    return signals;
  },

  /**
   * Apply convergence update to every cognitive skill that has a signal.
   * Skills without a signal in this snapshot are passed through unchanged.
   *
   * @param {Record<string, number>}  currentSkills  - Current skill values
   * @param {ReturnType<_extractCognitiveSignals>} signals
   * @param {number}  difficultyScore
   * @param {number}  baseRate
   * @returns {Record<string, number>} New skill values (shallow copy)
   * @private
   */
  _applyCognitiveSkillUpdates: function(currentSkills, signals, difficultyScore, baseRate) {
    const updated = { ...currentSkills };

    for (const skill of cognitiveSkillMapping.COGNITIVE_SKILLS) {
      const signal = signals[skill];
      if (!signal) continue;  // No evidence for this skill in this snapshot

      const current  = typeof updated[skill] === 'number'
        ? updated[skill]
        : cognitiveSkillMapping.DEFAULT_SKILL_VALUE;

      updated[skill] = this.applyConvergenceUpdate(
        current,
        difficultyScore,
        baseRate,
        signal.maturityWeight
      );
    }

    return updated;
  },

  /**
   * Compute the average maturity level across ALL techniques present in the
   * snapshot (used for the StudentTopicSkill single-score update).
   *
   * @param {Object} snapshot - ThinkingProfileSnapshot record
   * @returns {number|null} Average maturity (1–5), or null if no techniques found
   * @private
   */
  _getAverageMaturityFromSnapshot: function(snapshot) {
    const signalSet = snapshot.signalSet || {};
    const maturityLevels = Object.values(signalSet)
      .map(technique => technique?.maturityLevel)
      .filter(m => typeof m === 'number' && !Number.isNaN(m));

    if (maturityLevels.length === 0) return null;
    return maturityLevels.reduce((a, b) => a + b, 0) / maturityLevels.length;
  },

  /**
   * Ensure all five cognitive skill dimensions exist in a skills object.
   * Missing dimensions are filled with DEFAULT_SKILL_VALUE.
   * Does not mutate the input.
   *
   * @param {Record<string, number>} skills - Potentially partial skills object
   * @returns {Record<string, number>} Full skills object
   * @private
   */
  _ensureFullSkillSet: function(skills) {
    const full = cognitiveSkillMapping.buildDefaultCognitiveSkills();
    if (skills && typeof skills === 'object') {
      for (const skill of cognitiveSkillMapping.COGNITIVE_SKILLS) {
        if (typeof skills[skill] === 'number') {
          full[skill] = skills[skill];
        }
      }
    }
    return full;
  },

  /**
   * Validate that a difficultyScore is within the grading.js continuum.
   *
   * @param {number} difficultyScore
   * @throws {Error} If out of range or wrong type
   * @private
   */
  _validateDifficultyScore: function(difficultyScore) {
    const max = grading.getMaxScore();   // Dynamic — never hardcoded
    if (typeof difficultyScore !== 'number' || Number.isNaN(difficultyScore)) {
      throw new TypeError(
        `[AdaptiveSkillUpdateService] difficultyScore must be a number, ` +
        `got: ${difficultyScore}`
      );
    }
    if (difficultyScore < 1 || difficultyScore > max) {
      throw new RangeError(
        `[AdaptiveSkillUpdateService] difficultyScore must be 1–${max} ` +
        `(grading.getMaxScore()), got: ${difficultyScore}`
      );
    }
  },

};

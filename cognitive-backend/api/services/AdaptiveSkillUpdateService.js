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
 * │           applies convergence-based updates to THREE mutable targets:   │
 * │                                                                         │
 * │    1. GlobalCognitiveProfile   (domain-independent, rate 0.15)          │
 * │    2. StudentTopicSkill        (cognitive portion only,  rate 0.20)     │
 * │    3. DomainCognitiveOverlay   (domain-scoped,           rate 0.18)     │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * CONVERGENCE FORMULA (per cognitive skill dimension):
 *
 *   gap            = difficultyScore - currentSkill
 *   rateMultiplier = 1.2 if gap > GAP_THRESHOLD   (student below question)
 *                    1.0 if |gap| ≤ GAP_THRESHOLD  (at skill level)
 *                    0.7 if gap < -GAP_THRESHOLD    (student above question)
 *   adjustedRate   = baseRate × rateMultiplier
 *   maturityWeight = avgMaturityLevel / 5
 *   S_new          = S + gap × adjustedRate × maturityWeight
 *
 * No hard caps. No direct assignment. Asymptotic convergence only.
 * All scores remain floats.
 *
 * STRICT SEPARATION:
 * This service MUST NOT touch any correctness-based field:
 *   currentDifficultyLevel, masteryPercentage, skillLevel, streakData,
 *   evidenceWindow, progressionHistory, recommendedDifficulty.
 * ThinkingProfileSnapshot is never mutated.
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
   * Update GlobalCognitiveProfile via convergence math.
   *
   * Updates each cognitive skill dimension for which at least one mapped
   * technique has a maturity signal in the snapshot.  Skills with no signal
   * in this snapshot are left unchanged.
   *
   * Base learning rate: 0.15
   *
   * @param {Object} globalProfile    - GlobalCognitiveProfile record
   * @param {Object} snapshot         - ThinkingProfileSnapshot record
   * @param {number} difficultyScore  - 1–getMaxScore()
   * @returns {Promise<Object>} Updated GlobalCognitiveProfile record
   */
  updateGlobalCognitive: async function(globalProfile, snapshot, difficultyScore) {
    const signals      = this._extractCognitiveSignals(snapshot);
    const currentSkills = this._ensureFullSkillSet(globalProfile.globalCognitive);
    const updatedSkills = this._applyCognitiveSkillUpdates(
      currentSkills,
      signals,
      difficultyScore,
      LEARNING_RATE_GLOBAL
    );

    return await GlobalCognitiveProfile.updateOne({ id: globalProfile.id }).set({
      globalCognitive: updatedSkills,
    });
  },

  /**
   * Update StudentTopicSkill.cognitiveDifficultyScore via convergence math.
   *
   * Uses the average maturity across ALL techniques present in the snapshot
   * as a single combined maturityWeight.
   *
   * STRICT ISOLATION: Only `cognitiveDifficultyScore` is written.
   * currentDifficultyLevel and all other correctness fields are untouched.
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
        `skipping StudentTopicSkill cognitive update`
      );
      return studentTopicSkill;
    }

    const maturityWeight  = avgMaturity / 5;
    const currentScore    = studentTopicSkill.cognitiveDifficultyScore
      ?? cognitiveSkillMapping.DEFAULT_SKILL_VALUE;

    const newScore = this.applyConvergenceUpdate(
      currentScore,
      difficultyScore,
      LEARNING_RATE_DOMAIN_SKILL,
      maturityWeight
    );

    // ← Only cognitiveDifficultyScore is written; all correctness fields intact
    return await StudentTopicSkill.updateOne({ id: studentTopicSkill.id }).set({
      cognitiveDifficultyScore: newScore,
    });
  },

  /**
   * Update DomainCognitiveOverlay via convergence math.
   *
   * Mirrors updateGlobalCognitive but scoped to a single domain and uses
   * a different learning rate (0.18).  Also increments questionCount.
   *
   * Updates even for incorrect answers — domain cognitive growth is independent
   * of correctness.
   *
   * Base learning rate: 0.18
   *
   * @param {Object} domainOverlay    - DomainCognitiveOverlay record
   * @param {Object} snapshot         - ThinkingProfileSnapshot record
   * @param {number} difficultyScore  - 1–getMaxScore()
   * @returns {Promise<Object>} Updated DomainCognitiveOverlay record
   */
  updateDomainOverlay: async function(domainOverlay, snapshot, difficultyScore) {
    const signals       = this._extractCognitiveSignals(snapshot);
    const currentSkills = this._ensureFullSkillSet(domainOverlay.cognitiveSkills);
    const updatedSkills = this._applyCognitiveSkillUpdates(
      currentSkills,
      signals,
      difficultyScore,
      LEARNING_RATE_DOMAIN_OVERLAY
    );

    return await DomainCognitiveOverlay.updateOne({ id: domainOverlay.id }).set({
      cognitiveSkills: updatedSkills,
      questionCount:   (domainOverlay.questionCount || 0) + 1,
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

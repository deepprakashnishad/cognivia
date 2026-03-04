/**
 * cognitive_skill_mapping.js
 *
 * Configurable mapping between ThinkingProfileSnapshot technique names and the
 * five cognitive skill dimensions tracked in GlobalCognitiveProfile and
 * DomainCognitiveOverlay.
 *
 * DESIGN PRINCIPLES:
 * - External config — AdaptiveSkillUpdateService imports this; it is never
 *   hardcoded inside any service or model.
 * - Multiple techniques may map to the same cognitive skill dimension.
 *   Their maturity levels are averaged before applying the convergence formula.
 * - A technique NOT listed here contributes to no cognitive skill update.
 *   Unknown techniques are silently ignored (forward-compatible).
 * - Adding or re-mapping techniques requires ONLY a change here; service logic
 *   is fully driven by this config.
 *
 * TECHNIQUE SOURCE:
 * Technique names match the keys of ThinkingProfileSnapshot.signalSet, which
 * are populated by ThinkingProfileAnalysisService._buildSignalSetFromParameters.
 * They are also the `intent.primary` / `intent.secondary` values used in
 * scenario_archetypes.js.
 */

'use strict';

// ── Cognitive skill → techniques mapping ──────────────────────────────────────
//
// UPDATED: Aligned with current ThinkingProfileSnapshot.assessedParameters keys.
// These are the parameters output by ThinkingProfileAnalysisService._computeThinkingMetrics.
//
// Each cognitive skill dimension can be informed by multiple assessment parameters.
// When multiple parameters map to the same skill, their maturity levels are averaged.
//
// logicalReasoning: accuracyConsistency, challengeHandling
//   Logical reasoning is evidenced by accuracy/consistency and handling challenges effectively.
//
// abstraction: conceptualClarity
//   Abstraction capability is reflected in conceptual clarity.
//
// problemDecomposition: improvementTrajectory, challengeHandling
//   Problem decomposition is shown through growth trajectory and challenge handling.
//
// patternRecognition: accuracyConsistency, improvementTrajectory
//   Pattern recognition manifests in consistent accuracy and improvement patterns.
//
// analyticalDepth: conceptualClarity, communicationEffectiveness, improvementTrajectory
//   Analytical depth is demonstrated through conceptual clarity, communication, and growth analysis.
//
const SKILL_TO_TECHNIQUES = Object.freeze({
  logicalReasoning: [
    'accuracyConsistency',
    'challengeHandling',
  ],
  abstraction: [
    'conceptualClarity',
  ],
  problemDecomposition: [
    'improvementTrajectory',
    'challengeHandling',
  ],
  patternRecognition: [
    'accuracyConsistency',
    'improvementTrajectory',
  ],
  analyticalDepth: [
    'conceptualClarity',
    'communicationEffectiveness',
    'improvementTrajectory',
  ],
});

// ── Canonical list of cognitive skill dimensions ─────────────────────────────
//
// Must stay in sync with:
//   GlobalCognitiveProfile.globalCognitive  (JSON field keys)
//   DomainCognitiveOverlay.cognitiveSkills  (JSON field keys)
//
const COGNITIVE_SKILLS = Object.freeze([
  'logicalReasoning',
  'abstraction',
  'problemDecomposition',
  'patternRecognition',
  'analyticalDepth',
]);

// ── Default initial value for every cognitive skill dimension ─────────────────
//
// Used when a GlobalCognitiveProfile or DomainCognitiveOverlay is first created
// so the convergence formula always operates on a numeric baseline.
// Value of 1.0 = the absolute minimum of the unified difficulty continuum.
//
const DEFAULT_SKILL_VALUE = 1.0;

/**
 * Get the skill-to-techniques mapping.
 *
 * @returns {Record<string, string[]>}
 */
function getSkillToTechniquesMap() {
  return SKILL_TO_TECHNIQUES;
}

/**
 * Build a zeroed cognitive skill object using DEFAULT_SKILL_VALUE.
 * Used to initialise new profile records.
 *
 * @returns {Record<string, number>}
 */
function buildDefaultCognitiveSkills() {
  const skills = {};
  for (const skill of COGNITIVE_SKILLS) {
    skills[skill] = DEFAULT_SKILL_VALUE;
  }
  return skills;
}

module.exports = {
  SKILL_TO_TECHNIQUES,
  COGNITIVE_SKILLS,
  DEFAULT_SKILL_VALUE,
  getSkillToTechniquesMap,
  buildDefaultCognitiveSkills,
};

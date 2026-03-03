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

// ── Primary technique → cognitive skill mapping ───────────────────────────────
//
// ProblemFramingAccuracy  → logicalReasoning
//   Accurately framing a problem requires reasoning from constraints and goals.
//
// MultiStepDecomposition  → problemDecomposition
//   Breaking problems into ordered sub-tasks is exactly problem decomposition.
//
// AbstractConceptUse      → abstraction
//   Using abstract models, metaphors, or principles above concrete details.
//
// PatternIdentification   → patternRecognition
//   Recognising recurring structures or similarities across problem spaces.
//
// DeepComparativeAnalysis → analyticalDepth
//   Systematic comparison of options, weighing trade-offs at depth.
//
const TECHNIQUE_TO_SKILL = Object.freeze({
  ProblemFramingAccuracy:  'logicalReasoning',
  MultiStepDecomposition:  'problemDecomposition',
  AbstractConceptUse:      'abstraction',
  PatternIdentification:   'patternRecognition',
  DeepComparativeAnalysis: 'analyticalDepth',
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

// ── Reverse map (memoised) ────────────────────────────────────────────────────
let _reverseMap = null;

/**
 * Build (and memoise) the reverse map: cognitiveSkill → technique[].
 *
 * @returns {Record<string, string[]>}
 */
function getSkillToTechniquesMap() {
  if (_reverseMap) return _reverseMap;

  const map = {};
  for (const skill of COGNITIVE_SKILLS) {
    map[skill] = [];
  }
  for (const [technique, skill] of Object.entries(TECHNIQUE_TO_SKILL)) {
    if (map[skill]) {
      map[skill].push(technique);
    }
  }

  _reverseMap = Object.freeze(map);
  return _reverseMap;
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
  TECHNIQUE_TO_SKILL,
  COGNITIVE_SKILLS,
  DEFAULT_SKILL_VALUE,
  getSkillToTechniquesMap,
  buildDefaultCognitiveSkills,
};

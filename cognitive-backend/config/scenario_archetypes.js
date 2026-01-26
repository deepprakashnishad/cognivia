/**
 * Scenario Archetypes Configuration
 * 
 * Defines problem scenario types for holistic cognitive assessment.
 * Each archetype tests specific thinking skills and has characteristic failure modes.
 */

const scenarioArchetypes = [
  {
    "id": "AMBIGUOUS_REQUIREMENTS",
    "category": "FRAMING",
    "intent": {
      "primary": ["ProblemFramingAccuracy", "ConstraintAwareness"],
      "secondary": ["ContextSensitivity"]
    },
    "scenarioBias": {
      "ambiguityLevel": "high",
      "constraintVisibility": "low",
      "technicalDepth": "medium",
      "aiTrapProbability": "medium",
      "reflectionRequired": false
    },
    "failureModes": [
      "JumpingToSolution",
      "SilentAssumptions",
      "OverEngineering"
    ]
  },
  {
    "id": "HIDDEN_CONSTRAINTS",
    "category": "FRAMING",
    "intent": {
      "primary": ["ConstraintAwareness", "DecisionJustification"],
      "secondary": ["TradeoffAwareness"]
    },
    "scenarioBias": {
      "ambiguityLevel": "medium",
      "constraintVisibility": "hidden",
      "technicalDepth": "medium",
      "aiTrapProbability": "low",
      "reflectionRequired": false
    },
    "failureModes": [
      "IgnoringFeasibility",
      "IdealizedSolutions"
    ]
  },
  {
    "id": "TRADEOFF_TRAP",
    "category": "REASONING",
    "intent": {
      "primary": ["TradeoffAwareness", "DecisionJustification"],
      "secondary": ["UncertaintyHandling"]
    },
    "scenarioBias": {
      "ambiguityLevel": "medium",
      "constraintVisibility": "explicit",
      "technicalDepth": "low",
      "aiTrapProbability": "low",
      "reflectionRequired": false
    },
    "failureModes": [
      "SearchingForPerfectSolution",
      "DecisionAvoidance"
    ]
  },
  {
    "id": "OVERLOADED_PROBLEM_SPACE",
    "category": "DECOMPOSITION",
    "intent": {
      "primary": ["ProblemDecomposition", "PrioritizationJudgment"],
      "secondary": ["AbstractionAbility"]
    },
    "scenarioBias": {
      "ambiguityLevel": "low",
      "constraintVisibility": "explicit",
      "technicalDepth": "medium",
      "aiTrapProbability": "low",
      "reflectionRequired": false
    },
    "failureModes": [
      "SolvingEverything",
      "PoorSequencing"
    ]
  },
  {
    "id": "INTERDEPENDENT_DECISIONS",
    "category": "REASONING",
    "intent": {
      "primary": ["DecisionJustification"],
      "secondary": ["ConstraintAwareness"]
    },
    "scenarioBias": {
      "ambiguityLevel": "medium",
      "constraintVisibility": "partial",
      "technicalDepth": "medium",
      "aiTrapProbability": "low",
      "reflectionRequired": false
    },
    "failureModes": [
      "LocalOptimization",
      "IgnoringRippleEffects"
    ]
  },
  {
    "id": "INCOMPLETE_INFORMATION",
    "category": "REASONING",
    "intent": {
      "primary": ["UncertaintyHandling", "DecisionJustification"],
      "secondary": ["MentalFlexibility"]
    },
    "scenarioBias": {
      "ambiguityLevel": "high",
      "constraintVisibility": "partial",
      "technicalDepth": "low",
      "aiTrapProbability": "medium",
      "reflectionRequired": false
    },
    "failureModes": [
      "WaitingForPerfectData",
      "OverConfidence"
    ]
  },
  {
    "id": "MISLEADING_CONTEXT",
    "category": "ABSTRACTION",
    "intent": {
      "primary": ["AbstractionAbility", "ContextSensitivity"],
      "secondary": ["ProblemFramingAccuracy"]
    },
    "scenarioBias": {
      "ambiguityLevel": "medium",
      "constraintVisibility": "explicit",
      "technicalDepth": "medium",
      "aiTrapProbability": "low",
      "reflectionRequired": false
    },
    "failureModes": [
      "ChasingNoise",
      "OverFocusingOnDetails"
    ]
  },
  {
    "id": "PATTERN_BREAKER",
    "category": "CREATIVITY",
    "intent": {
      "primary": ["MentalFlexibility", "IdeaDiversity"],
      "secondary": ["NovelCombination"]
    },
    "scenarioBias": {
      "ambiguityLevel": "low",
      "constraintVisibility": "explicit",
      "technicalDepth": "medium",
      "aiTrapProbability": "medium",
      "reflectionRequired": false
    },
    "failureModes": [
      "RigidThinking",
      "BlindPatternReuse"
    ]
  },
  {
    "id": "AI_TEMPTATION",
    "category": "AI_AWARENESS",
    "intent": {
      "primary": ["AISteeringAbility", "OverRelianceDetection"],
      "secondary": ["AIOutputJudgment"]
    },
    "scenarioBias": {
      "ambiguityLevel": "low",
      "constraintVisibility": "explicit",
      "technicalDepth": "low",
      "aiTrapProbability": "high",
      "reflectionRequired": false
    },
    "failureModes": [
      "BlindTrustInAI",
      "CopyPasteThinking"
    ]
  },
  {
    "id": "AI_CONFIDENTLY_WRONG",
    "category": "AI_AWARENESS",
    "intent": {
      "primary": ["AIOutputJudgment"],
      "secondary": ["DecisionJustification"]
    },
    "scenarioBias": {
      "ambiguityLevel": "medium",
      "constraintVisibility": "explicit",
      "technicalDepth": "medium",
      "aiTrapProbability": "high",
      "reflectionRequired": false
    },
    "failureModes": [
      "AcceptingConfidentErrors",
      "AuthorityBias"
    ]
  },
  {
    "id": "SELF_REVIEW_REQUIRED",
    "category": "META_COGNITION",
    "intent": {
      "primary": ["SelfReflectionQuality", "ErrorSensitivity"],
      "secondary": []
    },
    "scenarioBias": {
      "ambiguityLevel": "low",
      "constraintVisibility": "explicit",
      "technicalDepth": "low",
      "aiTrapProbability": "low",
      "reflectionRequired": true
    },
    "failureModes": [
      "DefensiveThinking",
      "FailureToSelfCorrect"
    ]
  },
  {
    "id": "REAL_WORLD_MESSINESS",
    "category": "INTEGRATION",
    "intent": {
      "primary": ["ContextSensitivity", "ProblemFramingAccuracy"],
      "secondary": ["TradeoffAwareness"]
    },
    "scenarioBias": {
      "ambiguityLevel": "high",
      "constraintVisibility": "mixed",
      "technicalDepth": "medium",
      "aiTrapProbability": "medium",
      "reflectionRequired": false
    },
    "failureModes": [
      "TextbookThinking",
      "IgnoringHumanFactors"
    ]
  }
];

/**
 * Get scenario archetype by ID
 * @param {string} id - Archetype ID
 * @returns {object|null} - Scenario archetype object or null if not found
 */
function getScenarioArchetypeById(id) {
  if (!id) return null;
  return scenarioArchetypes.find(archetype => archetype.id === id) || null;
}

/**
 * Get all scenario archetypes by category
 * @param {string} category - Category name (FRAMING, REASONING, DECOMPOSITION, etc.)
 * @returns {array} - Array of scenario archetypes in that category
 */
function getScenarioArchetypesByCategory(category) {
  if (!category) return [];
  return scenarioArchetypes.filter(archetype => archetype.category === category);
}

/**
 * Get all scenario archetype IDs
 * @returns {array} - Array of all archetype IDs
 */
function getAllScenarioArchetypeIds() {
  return scenarioArchetypes.map(archetype => archetype.id);
}

/**
 * Get all categories
 * @returns {array} - Array of unique category names
 */
function getAllCategories() {
  return [...new Set(scenarioArchetypes.map(archetype => archetype.category))];
}

module.exports = {
  scenarioArchetypes,
  getScenarioArchetypeById,
  getScenarioArchetypesByCategory,
  getAllScenarioArchetypeIds,
  getAllCategories
};
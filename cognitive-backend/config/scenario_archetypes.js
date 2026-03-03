/**
 * Scenario Archetypes Configuration
 * 
 * Defines problem scenario types for holistic cognitive assessment.
 * Each archetype tests specific thinking skills and has characteristic failure modes.
 */

const rawScenarioArchetypes = [
  {
    "id": "AMBIGUOUS_REQUIREMENTS",
    "category": "FRAMING",
    "intent": {
      "primary": ["ProblemFramingAccuracy", "ConstraintAwareness"],
      "secondary": ["ContextSensitivity"]
    },
    "biasProfile": {
      "ambiguityLevel": { "min": 3, "max": 5, "trend": "increasing" },
      "constraintVisibility": { "min": 1, "max": 3, "trend": "decreasing" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 2, "max": 4, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 2, "max": 4, "trend": "increasing" },
      "constraintVisibility": { "min": 1, "max": 2, "trend": "decreasing" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 1, "max": 3, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 2, "max": 4, "trend": "increasing" },
      "constraintVisibility": { "min": 5, "max": 5, "trend": "static" },
      "technicalDepth": { "min": 1, "max": 3, "trend": "increasing" },
      "aiTrapProbability": { "min": 1, "max": 3, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 1, "max": 3, "trend": "increasing" },
      "constraintVisibility": { "min": 5, "max": 5, "trend": "static" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 1, "max": 2, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 2, "max": 4, "trend": "increasing" },
      "constraintVisibility": { "min": 2, "max": 4, "trend": "decreasing" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 1, "max": 3, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 3, "max": 5, "trend": "increasing" },
      "constraintVisibility": { "min": 2, "max": 4, "trend": "decreasing" },
      "technicalDepth": { "min": 1, "max": 3, "trend": "increasing" },
      "aiTrapProbability": { "min": 2, "max": 4, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 2, "max": 4, "trend": "increasing" },
      "constraintVisibility": { "min": 5, "max": 5, "trend": "static" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 1, "max": 3, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 1, "max": 3, "trend": "increasing" },
      "constraintVisibility": { "min": 5, "max": 5, "trend": "static" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 2, "max": 4, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 1, "max": 2, "trend": "static" },
      "constraintVisibility": { "min": 5, "max": 5, "trend": "static" },
      "technicalDepth": { "min": 1, "max": 2, "trend": "static" },
      "aiTrapProbability": { "min": 4, "max": 5, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 2, "max": 4, "trend": "increasing" },
      "constraintVisibility": { "min": 5, "max": 5, "trend": "static" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 4, "max": 5, "trend": "increasing" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 1, "max": 2, "trend": "static" },
      "constraintVisibility": { "min": 5, "max": 5, "trend": "static" },
      "technicalDepth": { "min": 1, "max": 2, "trend": "static" },
      "aiTrapProbability": { "min": 1, "max": 2, "trend": "static" },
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
    "biasProfile": {
      "ambiguityLevel": { "min": 3, "max": 5, "trend": "increasing" },
      "constraintVisibility": { "min": 2, "max": 4, "trend": "decreasing" },
      "technicalDepth": { "min": 2, "max": 4, "trend": "increasing" },
      "aiTrapProbability": { "min": 2, "max": 4, "trend": "increasing" },
      "reflectionRequired": false
    },
    "failureModes": [
      "TextbookThinking",
      "IgnoringHumanFactors"
    ]
  }
];

const grading = require('../api/utils/grading');

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function interpolate(min, max, t) {
  return min + (max - min) * t;
}

function resolveBiasProfile(biasProfile, expertiseLevel) {
  if (!biasProfile) {
    return {};
  }

  const normalizedLevel = clamp(expertiseLevel, 1, 5);
  const ratio = (normalizedLevel - 1) / 4;
  const resolved = {};

  Object.entries(biasProfile).forEach(([key, profile]) => {
    if (key === 'reflectionRequired') {
      resolved.reflectionRequired = Boolean(profile);
      return;
    }

    if (!profile || typeof profile !== 'object') {
      return;
    }

    const min = clamp(profile.min ?? 1, 1, 5);
    const max = clamp(profile.max ?? 5, 1, 5);
    const trend = profile.trend || 'static';

    let value;
    if (trend === 'increasing') {
      value = interpolate(min, max, ratio);
    } else if (trend === 'decreasing') {
      value = interpolate(max, min, ratio);
    } else {
      value = min;
    }

    resolved[key] = Number(value.toFixed(2));
  });

  return resolved;
}

const scenarioArchetypes = rawScenarioArchetypes.map((archetype) => ({
  ...archetype,
  // Legacy compatibility: provide a mid-level static bias snapshot
  scenarioBias: resolveBiasProfile(archetype.biasProfile, 3),
}));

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

/**
 * Resolve difficulty metadata from 1-60 scale
 * @param {number} difficultyNumber
 * @returns {{difficulty:number, grade:number, expertiseLevel:number, expertiseLabel:string}}
 */
function normalizeDifficultyInput(difficultyOrGrade, expertiseLevel) {
  if (typeof difficultyOrGrade === 'number') {
    if (typeof expertiseLevel === 'number') {
      return {
        gradeOrder: difficultyOrGrade,
        expertiseLevel,
      };
    }

    return {
      difficulty: difficultyOrGrade,
    };
  }

  if (difficultyOrGrade && typeof difficultyOrGrade === 'object') {
    const {
      difficulty,
      grade,
      gradeOrder,
      gradeCode,
      expertiseLevel: level,
      proficiencyLevel,
    } = difficultyOrGrade;
    if (typeof difficulty === 'number') {
      return { difficulty };
    }
    if (typeof gradeCode === 'string' && typeof (level ?? proficiencyLevel) === 'number') {
      return { gradeCode, expertiseLevel: level ?? proficiencyLevel };
    }
    if (typeof gradeOrder === 'number' && typeof (level ?? proficiencyLevel) === 'number') {
      return { gradeOrder, expertiseLevel: level ?? proficiencyLevel };
    }
    if (typeof grade === 'number' && typeof (level ?? proficiencyLevel) === 'number') {
      return { gradeOrder: grade, expertiseLevel: level ?? proficiencyLevel };
    }
  }

  return {};
}

function resolveDifficulty(difficultyOrGrade, expertiseLevel) {
  const normalized = normalizeDifficultyInput(difficultyOrGrade, expertiseLevel);

  let difficultyScore;

  if (typeof normalized.difficulty === 'number') {
    difficultyScore = normalized.difficulty;
  } else if (typeof normalized.gradeCode === 'string' && typeof normalized.expertiseLevel === 'number') {
    const proficiency = grading.PROFICIENCIES.find((item) => item.level === normalized.expertiseLevel);
    if (!proficiency) {
      throw new RangeError('expertiseLevel must be between 1 and 5');
    }
    difficultyScore = grading.getDifficultyScore(normalized.gradeCode, proficiency.label);
  } else if (typeof normalized.gradeOrder === 'number' && typeof normalized.expertiseLevel === 'number') {
    const grade = grading.GRADES.find((item) => item.order === normalized.gradeOrder);
    if (!grade) {
      throw new RangeError('gradeOrder is not defined in grade registry');
    }
    const proficiency = grading.PROFICIENCIES.find((item) => item.level === normalized.expertiseLevel);
    if (!proficiency) {
      throw new RangeError('expertiseLevel must be between 1 and 5');
    }
    difficultyScore = grading.getDifficultyScore(grade.code, proficiency.label);
  }

  if (typeof difficultyScore !== 'number' || Number.isNaN(difficultyScore)) {
    throw new Error('difficulty must be a number or gradeOrder/gradeCode with expertiseLevel');
  }

  const resolved = grading.getGradeAndProficiency(difficultyScore);

  return {
    difficulty: resolved.difficultyScore,
    gradeOrder: resolved.gradeOrder,
    gradeCode: resolved.gradeCode,
    stage: resolved.stage,
    expertiseLevel: resolved.proficiencyLevel,
    expertiseLabel: resolved.proficiencyLabel,
  };
}

/**
 * Resolve scenario bias dynamically for an archetype
 * @param {string} archetypeId
 * @param {number} difficultyNumber
 * @returns {object|null}
 */
function resolveScenarioBias(archetypeIdOrDifficulty, difficultyOrGrade, expertiseLevel) {
  let archetypeId = archetypeIdOrDifficulty;
  let difficultyInput = difficultyOrGrade;
  let expertiseInput = expertiseLevel;

  if (typeof archetypeIdOrDifficulty !== 'string') {
    const randomIndex = Math.floor(Math.random() * scenarioArchetypes.length);
    archetypeId = scenarioArchetypes[randomIndex]?.id;
    difficultyInput = archetypeIdOrDifficulty;
    expertiseInput = difficultyOrGrade;
  }

  const archetype = getScenarioArchetypeById(archetypeId);
  if (!archetype) return null;

  const { expertiseLevel: resolvedLevel } = resolveDifficulty(difficultyInput, expertiseInput);
  const scenarioBias = resolveBiasProfile(archetype.biasProfile, resolvedLevel);

  if (typeof archetypeIdOrDifficulty !== 'string') {
    return {
      archetypeId: archetype.id,
      scenarioBias,
    };
  }

  return scenarioBias;
}

module.exports = {
  scenarioArchetypes,
  getScenarioArchetypeById,
  getScenarioArchetypesByCategory,
  getAllScenarioArchetypeIds,
  getAllCategories,
  resolveDifficulty,
  resolveScenarioBias
};
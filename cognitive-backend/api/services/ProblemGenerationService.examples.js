/**
 * Example usage of ProblemGenerationService
 * 
 * This file demonstrates how to use the ProblemGenerationService
 * to generate both traditional and thinking profiling questions.
 * 
 * NOTE: This is for documentation/testing purposes.
 * Do not run this file directly without proper Sails environment.
 */

// ========================================================================
// EXAMPLE 1: Traditional Multiple-Choice Question
// ========================================================================

async function exampleTraditionalMCQ() {
  const question = await ProblemGenerationService.generateProblem({
    // Required fields
    topics: ['closures', 'scope'],
    domain: 'JavaScript',
    difficultyLevel: 25, // Grade 5, Intermediate level
    questionType: 'multiple-choice',
    assessmentType: 'traditional',
    createdBy: 'teacher-user-id-123',

    // Optional: Student context for personalization
    studentContext: {
      recentPerformance: {
        closures: { score: 0.6, attempts: 3 },
        scope: { score: 0.7, attempts: 2 }
      },
      learningStyle: 'visual',
      weakAreas: ['closure memory', 'nested functions']
    },

    // Optional: Topic context
    topicContext: {
      prerequisites: ['functions', 'variables', 'lexical scope'],
      learningObjectives: [
        'Understand closure creation',
        'Identify variable scope in nested functions'
      ]
    },

    // Optional: AI configuration
    temperature: 0.7,
    autoSave: true
  });

  return question;
}

// ========================================================================
// EXAMPLE 2: Traditional Code Debugging Question
// ========================================================================

async function exampleTraditionalDebugging() {
  const question = await ProblemGenerationService.generateProblem({
    topics: ['async/await', 'error handling', 'promises'],
    domain: 'JavaScript',
    difficultyLevel: 40, // Grade 8, Advanced level
    questionType: 'debugging',
    assessmentType: 'traditional',
    createdBy: 'teacher-user-id-123',

    // Optional: Cohort context
    cohortContext: {
      classAverage: 0.72,
      commonMistakes: [
        'Not handling promise rejections',
        'Mixing callbacks with async/await',
        'Not using try-catch blocks'
      ],
      recentTopics: ['promises', 'async patterns']
    },

    // Optional: Language
    language: 'en'
  });

  return question;
}

// ========================================================================
// EXAMPLE 3: Thinking Profiling Scenario
// ========================================================================

async function exampleThinkingProfiling() {
  const scenario = await ProblemGenerationService.generateProblem({
    // Required fields
    topics: ['API design', 'system constraints', 'user requirements'],
    domain: 'Software Engineering',
    difficultyLevel: 45, // Grade 9, Intermediate level
    questionType: 'scenario-analysis',
    assessmentType: 'thinking-profiling',
    scenarioArchetypeId: 'AMBIGUOUS_REQUIREMENTS', // REQUIRED for thinking-profiling
    createdBy: 'teacher-user-id-456',

    // Optional: Student thinking profile context
    studentContext: {
      cognitiveProfile: {
        ProblemFramingAccuracy: { averageMaturity: 2.5, trend: 'improving' },
        ConstraintAwareness: { averageMaturity: 3.0, trend: 'stable' },
        UncertaintyHandling: { averageMaturity: 2.0, trend: 'declining' }
      },
      recentScenarios: [
        { archetypeId: 'HIDDEN_CONSTRAINTS', performance: 'good' },
        { archetypeId: 'TRADEOFF_TRAP', performance: 'poor' }
      ],
      nextDevelopmentAreas: ['ProblemFramingAccuracy', 'DecisionJustification']
    },

    // Optional: Assessment context
    assessmentContext: {
      sessionGoal: 'Assess problem framing skills',
      totalQuestions: 3,
      currentQuestionNumber: 1,
      sessionType: 'diagnostic',
      timeAvailable: 45 // minutes
    },

    temperature: 0.8 // Higher for more creative scenarios
  });

  return scenario;
}

// ========================================================================
// EXAMPLE 4: Batch Generation
// ========================================================================

async function exampleBatchGeneration() {
  const questions = await ProblemGenerationService.generateBatch({
    count: 5,
    baseParams: {
      domain: 'Python',
      assessmentType: 'traditional',
      createdBy: 'teacher-user-id-789',
      language: 'en'
    },
    variations: [
      {
        topics: ['lists', 'iteration'],
        difficultyLevel: 15,
        questionType: 'multiple-choice'
      },
      {
        topics: ['dictionaries', 'data structures'],
        difficultyLevel: 20,
        questionType: 'code-completion'
      },
      {
        topics: ['functions', 'parameters'],
        difficultyLevel: 25,
        questionType: 'debugging'
      },
      {
        topics: ['classes', 'OOP'],
        difficultyLevel: 35,
        questionType: 'code-review'
      },
      {
        topics: ['file I/O', 'error handling'],
        difficultyLevel: 40,
        questionType: 'refactoring'
      }
    ],
    parallel: false // Generate sequentially to avoid rate limits
  });

  return questions;
}

// ========================================================================
// EXAMPLE 5: Without Auto-Save
// ========================================================================

async function exampleWithoutAutoSave() {
  // Generate question but don't save to database yet
  // Useful for preview, validation, or manual editing before saving
  const question = await ProblemGenerationService.generateProblem({
    topics: ['recursion', 'base cases'],
    domain: 'Algorithms',
    difficultyLevel: 30,
    questionType: 'short-answer',
    assessmentType: 'traditional',
    createdBy: 'teacher-user-id-123',
    autoSave: false // Don't save to database
  });

  // Validate structure
  const validation = ProblemGenerationService.validateQuestionStructure(question);
  console.log('Validation:', validation);

  // Manually save later if needed
  if (validation.isValid) {
    const saved = await Question.create(question).fetch();
    return saved;
  }

  return question;
}

// ========================================================================
// EXAMPLE 6: Using Different AI Providers
// ========================================================================

async function exampleDifferentProvider() {
  const question = await ProblemGenerationService.generateProblem({
    topics: ['sorting algorithms'],
    domain: 'Computer Science',
    difficultyLevel: 35,
    questionType: 'multiple-choice',
    assessmentType: 'traditional',
    createdBy: 'teacher-user-id-123',

    // AI provider configuration
    provider: 'claude', // Use Claude instead of OpenAI
    model: 'claude-3-opus-20240229',
    temperature: 0.6
  });

  return question;
}

// ========================================================================
// EXAMPLE 7: Complex Thinking Profiling with Multiple Contexts
// ========================================================================

async function exampleComplexThinkingProfiling() {
  const scenario = await ProblemGenerationService.generateProblem({
    topics: ['microservices', 'distributed systems', 'scalability'],
    domain: 'System Design',
    difficultyLevel: 55, // Grade 11, Expert level
    questionType: 'system-design',
    assessmentType: 'thinking-profiling',
    scenarioArchetypeId: 'REAL_WORLD_MESSINESS',
    createdBy: 'teacher-user-id-456',

    // Rich student context
    studentContext: {
      cognitiveProfile: {
        ProblemDecomposition: { averageMaturity: 4.2, trend: 'stable' },
        TradeoffAwareness: { averageMaturity: 3.8, trend: 'improving' },
        DecisionJustification: { averageMaturity: 4.0, trend: 'stable' },
        AISteeringAbility: { averageMaturity: 2.5, trend: 'improving' }
      },
      experienceLevel: 'senior',
      recentPatterns: {
        OverEngineering: { frequency: 'moderate', trend: 'decreasing' },
        PrematureOptimization: { frequency: 'low', trend: 'stable' }
      }
    },

    // Topic context
    topicContext: {
      prerequisites: [
        'Basic system design',
        'Database fundamentals',
        'API design',
        'Cloud services'
      ],
      learningObjectives: [
        'Design scalable microservice architectures',
        'Identify and justify architectural tradeoffs',
        'Handle real-world constraints and ambiguity'
      ],
      recentCoverage: [
        'CAP theorem',
        'Service mesh patterns',
        'Event-driven architecture'
      ]
    },

    // Cohort context
    cohortContext: {
      classLevel: 'advanced',
      averageMaturity: {
        ProblemDecomposition: 3.5,
        TradeoffAwareness: 3.2,
        ConstraintAwareness: 3.8
      },
      commonPatterns: {
        OverEngineering: 'frequent',
        SilentAssumptions: 'moderate',
        SearchingForPerfectSolution: 'frequent'
      }
    },

    // Assessment context
    assessmentContext: {
      sessionGoal: 'Assess real-world problem handling under ambiguity',
      totalQuestions: 2,
      currentQuestionNumber: 1,
      sessionType: 'summative',
      timeAvailable: 60,
      previousScenarios: ['AMBIGUOUS_REQUIREMENTS', 'TRADEOFF_TRAP'],
      focusAreas: ['DecisionJustification', 'UncertaintyHandling']
    },

    temperature: 0.85,
    model: 'gpt-4'
  });

  return scenario;
}

// ========================================================================
// UTILITY EXAMPLES
// ========================================================================

function exampleUtilities() {
  // Get supported question types
  const questionTypes = ProblemGenerationService.getSupportedQuestionTypes();
  console.log('Supported question types:', questionTypes);

  // Get supported assessment types
  const assessmentTypes = ProblemGenerationService.getSupportedAssessmentTypes();
  console.log('Supported assessment types:', assessmentTypes);

  // Validate a question structure
  const questionData = {
    problemStatement: 'What is a closure?',
    problemType: 'multiple-choice',
    domain: 'JavaScript',
    difficultyLevel: 25,
    options: [
      { text: 'A function', isCorrect: false },
      { text: 'A function with access to outer scope', isCorrect: true }
    ]
  };

  const validation = ProblemGenerationService.validateQuestionStructure(questionData);
  console.log('Validation result:', validation);
}

// ========================================================================
// EXPORTS
// ========================================================================

module.exports = {
  exampleTraditionalMCQ,
  exampleTraditionalDebugging,
  exampleThinkingProfiling,
  exampleBatchGeneration,
  exampleWithoutAutoSave,
  exampleDifferentProvider,
  exampleComplexThinkingProfiling,
  exampleUtilities
};

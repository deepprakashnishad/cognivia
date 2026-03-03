/**
 * ThinkingProfileSnapshot.js
 *
 * Descriptive analysis of HOW student approached the problem.
 * 
 * KEY CONCEPTS:
 * - Immutable snapshot of thinking patterns demonstrated
 * - Structured, measurable signals (not prose descriptions)
 * - Links to scenario archetypes for standardized measurement
 * - Evidence-backed observations with audit trail
 * - NOT grading/scoring - purely analytical/descriptive
 * 
 * CONSTITUTIONAL PRINCIPLE:
 * ThinkingProfileSnapshot is ANALYSIS - how the student approached it.
 * Does NOT contain scores, grades, or judgments (those are in Evaluation model).
 * Does NOT contain raw evidence (that's in AnswerSnapshot model).
 * Does NOT contain longitudinal patterns (that's in CognitiveProfile model).
 * 
 * PURPOSE:
 * - Capture structured signals about thinking patterns
 * - Enable aggregation into CognitiveProfile
 * - Support technique-based proficiency assessment
 * - Provide maturity-relative observations
 * - Enable comparison across attempts and students
 * 
 * @description :: Descriptive analysis of student thinking approach
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'thinking_profile_snapshots',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Answer snapshot ID
     * 
     * Links to AnswerSnapshot model (the raw evidence).
     * This profile is an analysis of that evidence.
     */
    answerSnapshotId: {
      type: 'string',
      required: true,
      columnName: 'answer_snapshot_id',
    },

    /**
     * User ID (Student ID)
     * 
     * Links to Student model.
     * Denormalized for query performance.
     */
    userId: {
      type: 'string',
      required: true,
      columnName: 'user_id',
    },

    /**
     * Problem ID (Question ID)
     * 
     * Links to Question model.
     * Denormalized for query performance.
     */
    problemId: {
      type: 'string',
      required: true,
      columnName: 'problem_id',
    },

    /**
     * Assessment ID (optional)
     * 
     * Links to Assessment model if part of formal assessment.
     * Denormalized for query performance.
     */
    assessmentId: {
      type: 'string',
      allowNull: true,
      columnName: 'assessment_id',
    },

    /**
     * Attempt number
     * 
     * Sequential attempt counter for this student on this problem.
     * Denormalized from AnswerSnapshot for query performance.
     */
    attemptNumber: {
      type: 'number',
      required: true,
      min: 1,
      columnName: 'attempt_number',
    },

    //  ╔═╗╔═╗╔═╗╔╗╔╔═╗╦═╗╦╔═╗  ╦  ╦╔╗╔╦╔═╔═╗╔═╗╔═╗
    //  ╚═╗║  ║╣ ║║║╠═╣╠╦╝║║ ║  ║  ║║║║╠╩╗╠═╣║ ╦║╣ 
    //  ╚═╝╚═╝╚═╝╝╚╝╩ ╩╩╚═╩╚═╝  ╩═╝╩╝╚╝╩ ╩╩ ╩╚═╝╚═╝

    /**
     * Scenario archetype ID
     * 
     * Links to scenario_archetypes.js configuration.
     * Identifies which scenario type was used.
     * 
     * Examples:
     * - 'AMBIGUOUS_REQUIREMENTS'
     * - 'TRADEOFF_TRAP'
     * - 'HIDDEN_CONSTRAINTS'
     * - 'GENERAL_PROBLEM_SOLVING' (for traditional questions)
     * 
     * This determines:
     * - Which techniques are being assessed
     * - What signal schema to use for analysis
     * - What maturity criteria apply
     */
    scenarioArchetypeId: {
      type: 'string',
      required: true,
      columnName: 'scenario_archetype_id',
    },

    /**
     * Scenario archetype snapshot (JSON)
     *
     * Full archetype definition denormalized from config at time of analysis.
     * Stored here so cognitive profile calculations remain independent of
     * future config changes.
     */
    scenarioArchetype: {
      type: 'json',
      columnName: 'scenario_archetype',
    },

    //  ╔═╗╔═╗╔╗╔╔╦╗╔═╗═╗ ╦╔╦╗╦ ╦╔═╗╦    ╔╦╗╔═╗╔╦╗╔═╗
    //  ║  ║ ║║║║ ║ ║╣ ╔╩╦╝ ║ ║ ║╠═╣║    ║║╠═╣ ║ ╠═╣
    //  ╚═╝╚═╝╝╚╝ ╩ ╚═╝╩ ╚═ ╩ ╚═╝╩ ╩╩═╝  ═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Question difficulty level (1-60)
     * 
     * Captures the difficulty level of the question for contextual analysis.
     * Used with studentTopicSkillLevel to calculate difficulty gap.
     */
    questionDifficultyLevel: {
      type: 'number',
      min: 1,
      max: 60,
      allowNull: true,
      columnName: 'question_difficulty_level',
    },

    /**
     * Student topic skill level (1-60)
     * 
     * Student's current skill level in the topic at time of assessment.
     * Used to calculate difficulty gap and contextual weightage.
     */
    studentTopicSkillLevel: {
      type: 'number',
      min: 1,
      max: 60,
      allowNull: true,
      columnName: 'student_topic_skill_level',
    },

    /**
     * Difficulty gap
     * 
     * Difference between question difficulty and student skill level.
     * Positive = question is harder than student level
     * Negative = question is easier than student level
     * 
     * Gap calculation: questionDifficultyLevel - studentTopicSkillLevel
     */
    difficultyGap: {
      type: 'number',
      allowNull: true,
      columnName: 'difficulty_gap',
    },

    /**
     * Contextual weightage (0.5 - 2.0)
     * 
     * Multiplier for thinking profile importance based on difficulty gap.
     * - 0.5: Question much below level (thinking less critical)
     * - 1.0: Question at level (normal thinking expected)
     * - 1.5: Question above level (thinking highly valuable)
     * 
     * This ensures fair evaluation:
     * - Expert on easy question: Low thinking score is OK (solved by memory)
     * - Beginner on hard question: High thinking score is exceptional
     */
    contextualWeightage: {
      type: 'number',
      min: 0.5,
      max: 2.0,
      allowNull: true,
      columnName: 'contextual_weightage',
    },

    /**
     * Assessed parameters (JSON)
     * 
     * Evidence-based cognitive parameters from thinking_profile_parameters.js
     * Only includes parameters with observable evidence.
     * 
     * Structure:
     * {
     *   "problem_decomposition": {
     *     "score": 4,
     *     "evidence": "Student broke problem into 3 clear sub-problems...",
     *     "reason_code": "DEMONSTRATED_CLEARLY"
     *   },
     *   "metacognition": {
     *     "score": 3,
     *     "evidence": "Student questioned own approach once...",
     *     "reason_code": "INCOMPLETE_APPLICATION"
     *   }
     * }
     */
    assessedParameters: {
      type: 'json',
      defaultsTo: {},
      columnType: 'json',
    },

    /**
     * Overall thinking quality (0-1)
     * 
     * Holistic assessment of thinking quality across all parameters.
     * Considers contextual factors and difficulty gap.
     * Stored as float rounded to 2 decimal places.
     */
    overallThinkingQuality: {
      type: 'number',
      min: 0,
      max: 1,
      allowNull: true,
      columnName: 'overall_thinking_quality',
    },

    /**
     * Compared to own history (JSON)
     * 
     * Comparison with student's previous thinking profile snapshots.
     * Tracks improvement/decline in specific parameters.
     * 
     * Structure:
     * {
     *   "isFirstAssessment": false,
     *   "previousSnapshotCount": 5,
     *   "improved": [
     *     {
     *       "parameter": "problem_decomposition",
     *       "previousAverage": 3.2,
     *       "current": 4,
     *       "improvement": 0.8
     *     }
     *   ],
     *   "declined": [],
     *   "consistent": [...]
     * }
     */
    comparedToOwnHistory: {
      type: 'json',
      defaultsTo: {},
      columnType: 'json',
    },

    /**
     * Scenario-specific assessment (JSON)
     * 
     * Additional assessment for thinking-profiling questions.
     * Evaluates scenario archetype-specific techniques.
     * 
     * Structure:
     * {
     *   "techniquesObserved": ["clarification_seeking", "constraint_validation"],
     *   "maturityLevel": 4,
     *   "strengths": ["Systematic inquiry approach", "Proactive clarification"],
     *   "areasForGrowth": ["Could improve follow-up depth"]
     * }
     */
    scenarioSpecificAssessment: {
      type: 'json',
      columnType: 'json',
    },

    //  ╔═╗╦╔═╗╔╗╔╔═╗╦    ╔═╗╔═╗╔╦╗
    //  ╚═╗║║ ╦║║║╠═╣║    ╚═╗║╣  ║ 
    //  ╚═╝╩╚═╝╝╚╝╩ ╩╩═╝  ╚═╝╚═╝ ╩ 

    /**
     * Signal set (JSON)
     * 
     * Structured, measurable observations about thinking patterns.
     * Schema defined by scenario archetype's signalSchema.
     * 
     * Structure:
     * {
     *   [TechniqueName]: {
     *     metrics: {
     *       [metricName]: value,
     *       ...
     *     },
     *     patterns: [enum values from scenario schema],
     *     maturityLevel: 1-5,
     *     maturityReasoning: string,
     *     evidenceIds: [array of evidence reference IDs]
     *   },
     *   ...
     * }
     * 
     * Example for AMBIGUOUS_REQUIREMENTS scenario:
     * {
     *   ProblemFramingAccuracy: {
     *     metrics: {
     *       clarificationQuestionsAsked: 4,
     *       criticalAmbiguitiesIdentified: 0.75,
     *       timeToFirstClarification: 45,
     *       clarificationDepth: 2.5
     *     },
     *     patterns: [
     *       'systematic-inquiry',
     *       'proactive-clarification',
     *       'requirement-focused'
     *     ],
     *     maturityLevel: 3,
     *     maturityReasoning: 'Matched developing criteria: systematic-inquiry + criticalAmbiguitiesIdentified >= 0.5',
     *     evidenceIds: ['ev-001', 'ev-002', 'ev-003']
     *   },
     *   ConstraintAwareness: {
     *     metrics: {
     *       constraintQuestionsAsked: 2,
     *       hiddenConstraintsDiscovered: 0.67,
     *       constraintValidationAttempts: 1
     *     },
     *     patterns: [
     *       'constraint-seeking',
     *       'explicit-constraint-validation'
     *     ],
     *     maturityLevel: 3,
     *     maturityReasoning: 'Matched developing criteria: constraint-seeking + hiddenConstraintsDiscovered >= 0.5',
     *     evidenceIds: ['ev-004', 'ev-005']
     *   }
     * }
     * 
     * Key characteristics:
     * - Quantifiable metrics (numbers, ratios, counts)
     * - Categorical patterns (enum values for aggregation)
     * - Maturity level (1-5 standardized scale)
     * - Evidence-backed (traceable to AnswerSnapshot)
     */
    signalSet: {
      type: 'json',
      required: true,
      columnType: 'json',
    },

    //  ╔═╗╦  ╦╦╔╦╗╔═╗╔╗╔╔═╗╔═╗  ╦═╗╔═╗╔═╗╔═╗╦═╗╔═╗╔╗╔╔═╗╔═╗╔═╗
    //  ║╣ ╚╗╔╝║ ║║║╣ ║║║║  ║╣   ╠╦╝║╣ ║╣ ║╣ ╠╦╝║╣ ║║║║  ║╣ ╚═╗
    //  ╚═╝ ╚╝ ╩═╩╝╚═╝╝╚╝╚═╝╚═╝  ╩╚═╚═╝╚  ╚═╝╩╚═╚═╝╝╚╝╚═╝╚═╝╚═╝

    /**
     * Evidence references (JSON array)
     * 
     * Links observations in signalSet back to raw evidence in AnswerSnapshot.
     * Provides audit trail and enables validation of analysis.
     * 
     * Structure:
     * [
     *   {
     *     id: 'ev-001',
     *     techniqueName: 'ProblemFramingAccuracy',
     *     observation: 'Identified 3 out of 4 critical ambiguities',
     *     evidence: {
     *       answerSnapshotId: 'answer-abc-123',
     *       conversationIndices: [0, 2, 5],
     *       timestamps: ['2026-01-26T10:00:45Z', '2026-01-26T10:02:15Z', '2026-01-26T10:05:30Z'],
     *       excerpts: [
     *         'Student: "What age group is this for?"',
     *         'Student: "Are there budget constraints?"',
     *         'Student: "What defines success?"'
     *       ]
     *     },
     *     confidence: 'high'
     *   },
     *   {
     *     id: 'ev-002',
     *     techniqueName: 'ProblemFramingAccuracy',
     *     observation: 'Asked follow-up questions (depth: 2.5)',
     *     evidence: {
     *       answerSnapshotId: 'answer-abc-123',
     *       conversationIndices: [1, 3],
     *       timestamps: ['2026-01-26T10:01:30Z', '2026-01-26T10:03:00Z'],
     *       excerpts: [
     *         'Student: "So K-12 means elementary through high school?"',
     *         'Student: "Would this include special education students?"'
     *       ]
     *     },
     *     confidence: 'high'
     *   }
     * ]
     */
    evidenceReferences: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    //  ╔╦╗╔═╗╔╦╗╦ ╦╦═╗╦╔╦╗╦ ╦  ╔╗╔╔═╗╔╦╗╔═╗╔═╗
    //  ║║║╠═╣ ║ ║ ║╠╦╝║ ║ ╚╦╝  ║║║║ ║ ║ ║╣ ╚═╗
    //  ╩ ╩╩ ╩ ╩ ╚═╝╩╚═╩ ╩  ╩   ╝╚╝╚═╝ ╩ ╚═╝╚═╝

    /**
     * Maturity-relative notes (JSON)
     * 
     * Contextualizes observations relative to student's developmental stage.
     * Helps interpret signals within appropriate context.
     * 
     * Structure:
     * {
     *   studentContext: {
     *     grade: 10,
     *     priorExposure: 'First thinking profiling assessment',
     *     topicFamiliarity: 'medium',
     *     priorAttemptsOnScenarioType: 0
     *   },
     *   
     *   relativeObservations: [
     *     {
     *       techniqueName: 'ProblemFramingAccuracy',
     *       observation: 'Asked 4 clarification questions',
     *       context: 'Grade 10 students typically ask 2-3 questions on first attempt',
     *       interpretation: 'Above expected for developmental stage and first exposure',
     *       growthArea: 'Could develop follow-up question depth'
     *     },
     *     {
     *       techniqueName: 'ConstraintAwareness',
     *       observation: 'Discovered 67% of hidden constraints',
     *       context: 'First-time students often miss hidden constraints entirely',
     *       interpretation: 'Strong performance for first attempt',
     *       growthArea: 'Practice explicit constraint validation'
     *     }
     *   ],
     *   
     *   developmentalStage: 'emerging-systematic-thinker',
     *   
     *   nextSteps: [
     *     'Practice synthesis - summarize understanding periodically',
     *     'Develop constraint validation habit - confirm assumptions with stakeholders',
     *     'Try non-linear problem approaches when appropriate'
     *   ]
     * }
     */
    maturityRelativeNotes: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╦  ╦╔═╗╦═╗╔═╗╦╔═╗╔╗╔╦╔╗╔╔═╗
    //  ╚╗╔╝║╣ ╠╦╝╚═╗║║ ║║║║║║║║║ ╦
    //   ╚╝ ╚═╝╩╚═╚═╝╩╚═╝╝╚╝╩╝╚╝╚═╝

    /**
     * Versioning (JSON)
     * 
     * Tracks analysis version and enables re-analysis with updated models.
     * 
     * Structure:
     * {
     *   profileVersion: 1,
     *   analysisDate: '2026-01-26T10:30:00Z',
     *   analyzerModel: 'thinking-profiler-v2.3',
     *   scenarioArchetypeVersion: '1.0',
     *   
     *   analysisContext: {
     *     scenarioArchetypeId: 'AMBIGUOUS_REQUIREMENTS',
     *     focusTechniques: ['ProblemFramingAccuracy', 'ConstraintAwareness'],
     *     comparisonBaseline: 'grade-10-first-attempt'
     *   },
     *   
     *   revisionHistory: [
     *     {
     *       version: 1,
     *       date: '2026-01-26T10:30:00Z',
     *       reason: 'Initial analysis',
     *       changedFields: []
     *     }
     *   ]
     * }
     */
    versioning: {
      type: 'json',
      required: true,
      columnType: 'json',
    },

    //  ╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Analysis status
     * 
     * Lifecycle state of this profile snapshot.
     * 
     * - pending: Analysis queued but not started
     * - processing: AI currently analyzing
     * - completed: Analysis finished successfully
     * - failed: Analysis failed (error logged)
     * - requires-review: AI flagged for manual review
     */
    analysisStatus: {
      type: 'string',
      isIn: ['pending', 'processing', 'completed', 'partial', 'failed', 'requires-review'],
      defaultsTo: 'pending',
      columnName: 'analysis_status',
    },

    /**
     * Confidence score (0-1)
     * 
     * AI's confidence in the analysis accuracy.
     * Low confidence may trigger manual review.
     */
    confidenceScore: {
      type: 'number',
      min: 0,
      max: 1,
      allowNull: true,
      columnName: 'confidence_score',
    },

    /**
     * Analysis metadata (JSON)
     * 
     * Technical details about the analysis process.
     * 
     * {
     *   processingTimeMs: 3421,
     *   tokensUsed: 2847,
     *   modelTemperature: 0.3,
     *   retryCount: 0,
     *   errorLog: null
     * }
     */
    analysisMetadata: {
      type: 'json',
      defaultsTo: {},
      columnName: 'analysis_metadata',
    },

    //  ╔═╗╔╦╗╔╗ ╔═╗╔╦╗╔═╗
    //  ║╣ ║║║╠╩╗║╣  ║║╚═╗
    //  ╚═╝╩ ╩╚═╝╚═╝═╩╝╚═╝
    // (none - explicit foreign keys only)

    //  ╔╦╗╦╔╦╗╔═╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔═╗
    //   ║ ║║║║║╣ ╚═╗ ║ ╠═╣║║║╠═╝╚═╗
    //   ╩ ╩╩ ╩╚═╝╚═╝ ╩ ╩ ╩╩ ╩╩  ╚═╝

    createdAt: {
      type: 'ref',
      columnType: 'datetime',
      autoCreatedAt: true,
    },

    updatedAt: {
      type: 'ref',
      columnType: 'datetime',
      autoUpdatedAt: true,
    },

  },

  //  ╦  ╦╔═╗╔═╗╔═╗╦ ╦╔═╗╦  ╔═╗  ╦ ╦╔═╗╔═╗╦╔═╔═╗
  //  ║  ║╠╣ ║╣ ║  ╚╦╝║  ║  ║╣   ╠═╣║ ║║ ║╠╩╗╚═╗
  //  ╩═╝╩╚  ╚═╝╚═╝ ╩ ╚═╝╩═╝╚═╝  ╩ ╩╚═╝╚═╝╩ ╩╚═╝

  beforeCreate: async function(values, proceed) {
    // Validate signalSet structure
    if (!values.signalSet || typeof values.signalSet !== 'object') {
      throw new Error('signalSet must be a valid JSON object');
    }

    // Validate each technique in signalSet has required fields
    for (const [techniqueName, signals] of Object.entries(values.signalSet)) {
      if (!signals.metrics || typeof signals.metrics !== 'object') {
        throw new Error(`signalSet.${techniqueName} must have metrics object`);
      }
      if (!Array.isArray(signals.patterns)) {
        throw new Error(`signalSet.${techniqueName} must have patterns array`);
      }
      if (typeof signals.maturityLevel !== 'number' || signals.maturityLevel < 1 || signals.maturityLevel > 5) {
        throw new Error(`signalSet.${techniqueName}.maturityLevel must be 1-5`);
      }
      if (!Array.isArray(signals.evidenceIds)) {
        throw new Error(`signalSet.${techniqueName} must have evidenceIds array`);
      }
    }

    // Ensure versioning object exists
    if (!values.versioning) {
      values.versioning = {
        profileVersion: 1,
        analysisDate: new Date().toISOString(),
        analyzerModel: 'thinking-profiler-v1.0',
        scenarioArchetypeVersion: '1.0',
        analysisContext: {
          scenarioArchetypeId: values.scenarioArchetypeId,
          focusTechniques: Object.keys(values.signalSet),
        },
        revisionHistory: [
          {
            version: 1,
            date: new Date().toISOString(),
            reason: 'Initial analysis',
            changedFields: []
          }
        ]
      };
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Prevent modification after completion (immutable)
    if (this.analysisStatus === 'completed') {
      const protectedFields = ['signalSet', 'evidenceReferences', 'scenarioArchetypeId', 'answerSnapshotId'];
      const attemptedChanges = Object.keys(valuesToSet).filter(key => protectedFields.includes(key));
      
      if (attemptedChanges.length > 0) {
        throw new Error(`Cannot modify ${attemptedChanges.join(', ')} after analysis completion. ThinkingProfileSnapshot is immutable.`);
      }
    }

    // If reanalyzing, increment version
    if (valuesToSet.signalSet && this.versioning) {
      const currentVersion = this.versioning.profileVersion || 1;
      valuesToSet.versioning = {
        ...this.versioning,
        profileVersion: currentVersion + 1,
        revisionHistory: [
          ...(this.versioning.revisionHistory || []),
          {
            version: currentVersion + 1,
            date: new Date().toISOString(),
            reason: 'Re-analysis with updated model',
            changedFields: Object.keys(valuesToSet)
          }
        ]
      };
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Find all profile snapshots for a student
   * 
   * @param {string} userId - Student ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of thinking profile snapshots
   */
  findByStudent: async function(userId, options = {}) {
    const { status = 'completed', sort = 'createdAt DESC' } = options;

    const criteria = { userId };
    
    if (status) {
      criteria.analysisStatus = status;
    }

    return await ThinkingProfileSnapshot.find(criteria).sort(sort);
  },

  /**
   * Find all profile snapshots for a specific scenario archetype
   * 
   * @param {string} userId - Student ID
   * @param {string} scenarioArchetypeId - Scenario archetype ID
   * @returns {Promise<Array>} Array of thinking profile snapshots
   */
  findByScenarioArchetype: async function(userId, scenarioArchetypeId) {
    return await ThinkingProfileSnapshot.find({
      userId,
      scenarioArchetypeId,
      analysisStatus: 'completed'
    }).sort('createdAt ASC');
  },

  /**
   * Get profile snapshot for a specific answer snapshot
   * 
   * @param {string} answerSnapshotId - Answer snapshot ID
   * @returns {Promise<Object|null>} Thinking profile snapshot or null
   */
  getByAnswerSnapshot: async function(answerSnapshotId) {
    return await ThinkingProfileSnapshot.findOne({
      answerSnapshotId,
      analysisStatus: 'completed'
    });
  },

  /**
   * Get maturity level for a specific technique
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @param {string} techniqueName - Technique name
   * @returns {number|null} Maturity level (1-5) or null if not assessed
   */
  getMaturityLevel: function(snapshot, techniqueName) {
    return snapshot.signalSet?.[techniqueName]?.maturityLevel || null;
  },

  /**
   * Get all techniques assessed in this snapshot
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @returns {Array} Array of technique names
   */
  getAssessedTechniques: function(snapshot) {
    return Object.keys(snapshot.signalSet || {});
  },

  /**
   * Get patterns observed for a technique
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @param {string} techniqueName - Technique name
   * @returns {Array} Array of pattern strings
   */
  getPatterns: function(snapshot, techniqueName) {
    return snapshot.signalSet?.[techniqueName]?.patterns || [];
  },

  /**
   * Check if snapshot shows evidence of specific pattern
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @param {string} techniqueName - Technique name
   * @param {string} pattern - Pattern to check for
   * @returns {boolean} True if pattern was observed
   */
  hasPattern: function(snapshot, techniqueName, pattern) {
    const patterns = this.getPatterns(snapshot, techniqueName);
    return patterns.includes(pattern);
  },

  /**
   * Get metric value for a technique
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @param {string} techniqueName - Technique name
   * @param {string} metricName - Metric name
   * @returns {any} Metric value or null if not found
   */
  getMetric: function(snapshot, techniqueName, metricName) {
    return snapshot.signalSet?.[techniqueName]?.metrics?.[metricName] || null;
  },

  /**
   * Get evidence references for a technique
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @param {string} techniqueName - Technique name
   * @returns {Array} Array of evidence reference objects
   */
  getEvidenceForTechnique: function(snapshot, techniqueName) {
    const evidenceIds = snapshot.signalSet?.[techniqueName]?.evidenceIds || [];
    return snapshot.evidenceReferences.filter(ref => evidenceIds.includes(ref.id));
  },

  /**
   * Calculate average maturity level across all techniques
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @returns {number} Average maturity level (1-5)
   */
  getAverageMaturityLevel: function(snapshot) {
    const techniques = Object.values(snapshot.signalSet || {});
    if (techniques.length === 0) return 0;
    
    const sum = techniques.reduce((acc, technique) => acc + (technique.maturityLevel || 0), 0);
    return Math.round((sum / techniques.length) * 10) / 10; // Round to 1 decimal
  },

  /**
   * Get strongest technique (highest maturity level)
   * 
   * @param {Object} snapshot - Thinking profile snapshot record
   * @returns {Object|null} { techniqueName, maturityLevel } or null
   */
  getStrongestTechnique: function(snapshot) {
    let strongest = null;
    let maxLevel = 0;

    for (const [techniqueName, signals] of Object.entries(snapshot.signalSet || {})) {
      if (signals.maturityLevel > maxLevel) {
        maxLevel = signals.maturityLevel;
        strongest = { techniqueName, maturityLevel: signals.maturityLevel };
      }
    }

    return strongest;
  },

};

/**
 * Assessment.js
 *
 * Describes why and how an attempt exists.
 * 
 * IMPORTANT DISTINCTION:
 * - Assessment = Context and purpose of the attempt (WHY it exists)
 * - Evaluation = Scoring and analysis of responses (WHAT happened)
 * 
 * KEY CONCEPTS:
 * - Defines the MODE of engagement (practice, learning, exam, challenge)
 * - Captures the PURPOSE and goals of the assessment
 * - Sets TIMING constraints and deadlines
 * - Links to assignment/course metadata
 * - Configured BEFORE student starts
 * 
 * CONSTITUTIONAL PRINCIPLE:
 * Assessment is descriptive metadata about the attempt context.
 * It does NOT contain scores, results, or cognitive analysis.
 * 
 * PURPOSE:
 * - Define assessment parameters before attempt begins
 * - Support different learning contexts (practice vs exam)
 * - Enable educators to configure assessments
 * - Track assignment requirements and deadlines
 * - Support adaptive learning pathways
 * 
 * @description :: Assessment context and configuration
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'assessments',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Assessment title
     * 
     * Human-readable name for this assessment.
     * Examples:
     * - "Week 3 Practice Quiz"
     * - "Final Exam - Algebra"
     * - "Daily Challenge - Logic Puzzles"
     * - "Self-Assessment: System Design"
     */
    title: {
      type: 'string',
      required: true,
      maxLength: 200,
    },

    /**
     * Assessment description
     * 
     * Detailed explanation of the assessment purpose and content.
     * Shown to students before they begin.
     */
    description: {
      type: 'string',
      columnType: 'text',
      allowNull: true,
    },

    /**
     * Assessment mode
     * 
     * Defines the primary context and purpose:
     * 
     * - practice: Informal skill-building, no stakes, unlimited attempts
     * - learning: Guided exploration with hints and feedback
     * - quiz: Formal but low-stakes check for understanding
     * - exam: High-stakes formal evaluation, strict rules
     * - challenge: Competitive or time-based challenges
     * - diagnostic: Initial assessment to gauge baseline
     * - adaptive: Dynamically adjusts difficulty based on performance
     * - review: Revisiting previously covered material
     * - homework: Assigned work to be completed outside class
     * - project: Extended multi-part assessment
     */
    mode: {
      type: 'string',
      isIn: [
        'practice',
        'learning',
        'quiz',
        'exam',
        'challenge',
        'diagnostic',
        'adaptive',
        'review',
        'homework',
        'project',
      ],
      required: true,
    },

    /**
     * Assessment purpose
     * 
     * Free-form explanation of WHY this assessment exists.
     * Examples:
     * - "Reinforce understanding of fractions before test"
     * - "Evaluate readiness for next unit"
     * - "Daily practice to maintain skills"
     * - "Identify knowledge gaps for targeted remediation"
     */
    purpose: {
      type: 'string',
      columnType: 'text',
      allowNull: true,
    },

    /**
     * Learning objectives (JSON array)
     * 
     * Specific goals or outcomes this assessment targets.
     * Examples:
     * [
     *   "Solve multi-step equations",
     *   "Apply logical reasoning to real-world scenarios",
     *   "Demonstrate understanding of algorithm efficiency"
     * ]
     */
    learningObjectives: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Topics covered (JSON array of topic IDs)
     * 
     * Links to Topic model.
     * Defines which topic areas this assessment covers.
     */
    topicIds: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Target difficulty range (JSON)
     * 
     * Defines the difficulty boundaries for this assessment.
     * {
     *   min: 20,
     *   max: 35,
     *   adaptive: true  // If true, difficulty adjusts during assessment
     * }
     */
    difficultyRange: {
      type: 'json',
      defaultsTo: {
        min: 1,
        max: 60,
        adaptive: false,
      },
    },

    /**
     * Target grade level (grade code from grading.js GRADES registry)
     *
     * Replaces the old numeric 1-12 field.  Accepts any code from the
     * GRADES array in api/utils/grading.js, covering school, undergrad,
     * postgrad, and professional levels.
     *
     * Examples: 'GRADE_6', 'UNDERGRAD_YEAR_1', 'EARLY_PROFESSIONAL'
     */
    targetGrade: {
      type: 'string',
      isIn: [
        'GRADE_1', 'GRADE_2', 'GRADE_3', 'GRADE_4', 'GRADE_5',
        'GRADE_6', 'GRADE_7', 'GRADE_8', 'GRADE_9', 'GRADE_10',
        'GRADE_11', 'GRADE_12',
        'UNDERGRAD_YEAR_1', 'UNDERGRAD_YEAR_2', 'UNDERGRAD_YEAR_3', 'UNDERGRAD_YEAR_4',
        'POSTGRAD_YEAR_1', 'POSTGRAD_YEAR_2',
        'EARLY_PROFESSIONAL', 'MID_PROFESSIONAL', 'SENIOR_PROFESSIONAL',
      ],
      allowNull: true,
    },

    /**
     * Assessment type
     * 
     * Determines the evaluation approach:
     * - traditional: Fixed correct answers, right/wrong evaluation
     * - thinking-profiling: Conversation-based cognitive assessment
     * - hybrid: Mix of both approaches
     */
    assessmentType: {
      type: 'string',
      isIn: ['traditional', 'thinking-profiling', 'hybrid'],
      defaultsTo: 'hybrid',
    },

    /**
     * Scenario archetype IDs (JSON array)
     * 
     * For thinking-profiling assessments.
     * Links to scenario archetypes in config/scenario_archetypes.js
     * 
     * Examples:
     * ['AMBIGUOUS_REQUIREMENTS', 'TRADEOFF_TRAP']
     */
    scenarioArchetypeIds: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    //  ╔╦╗╦╔╦╗╦╔╗╔╔═╗  ╔═╗╔═╗╔╗╔╔═╗╔╦╗╦═╗╔═╗╦╔╗╔╔╦╗╔═╗
    //   ║ ║║║║║║║║║ ╦  ║  ║ ║║║║╚═╗ ║ ╠╦╝╠═╣║║║║ ║ ╚═╗
    //   ╩ ╩╩ ╩╩╝╚╝╚═╝  ╚═╝╚═╝╝╚╝╚═╝ ╩ ╩╚═╩ ╩╩╝╚╝ ╩ ╚═╝

    /**
     * Time limit (seconds)
     * 
     * Maximum time allowed to complete the assessment.
     * null = no time limit
     * 
     * Examples:
     * - 1800 (30 minutes)
     * - 3600 (1 hour)
     * - 7200 (2 hours)
     */
    timeLimit: {
      type: 'number',
      min: 0,
      allowNull: true,
    },

    /**
     * Time limit per question (seconds)
     * 
     * Maximum time for each individual question.
     * Used for timed challenges or pressure tests.
     * null = no per-question limit
     */
    timeLimitPerQuestion: {
      type: 'number',
      min: 0,
      allowNull: true,
    },

    /**
     * Start date/time
     * 
     * When the assessment becomes available.
     * null = available immediately
     */
    startDate: {
      type: 'ref',
      columnType: 'datetime',
      },

    /**
     * Due date/time
     * 
     * Deadline for completing the assessment.
     * null = no deadline
     */
    dueDate: {
      type: 'ref',
      columnType: 'datetime',
      },

    /**
     * Late submission allowed
     * 
     * Can students submit after due date?
     */
    allowLateSubmission: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Late penalty (percentage)
     * 
     * Score reduction for late submissions.
     * Examples:
     * - 10 = 10% penalty
     * - 50 = 50% penalty
     * null = no penalty (or not applicable)
     */
    latePenalty: {
      type: 'number',
      min: 0,
      max: 100,
      allowNull: true,
    },

    //  ╔═╗╔═╗╔═╗╦╔═╗╔╗╔╔╦╗╔═╗╔╗╔╔╦╗  ╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ╠═╣╚═╗╚═╗║║ ╦║║║║║║║╣ ║║║ ║   ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝╚═╝╩╚═╝╝╚╝╩ ╩╚═╝╝╚╝ ╩   ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Assignment ID
     * 
     * Links to external assignment/course system.
     * Used for integration with LMS or assignment tracking.
     */
    assignmentId: {
      type: 'string',
      allowNull: true,
    },

    /**
     * Course ID
     * 
     * Links to course/class this assessment belongs to.
     */
    courseId: {
      type: 'string',
      allowNull: true,
    },

    /**
     * Unit/Module/Chapter
     * 
     * Which curriculum unit this assessment covers.
     * Example: "Unit 3: Fractions and Decimals"
     */
    unit: {
      type: 'string',
      maxLength: 200,
      allowNull: true,
    },

    /**
     * Created by (educator/admin user ID)
     * 
     * Who created this assessment configuration.
     * Links to AppUser with role 'educator' or 'admin'
     */
    createdBy: {
      type: 'string',
      required: true,
    },

    /**
     * Assigned to (JSON array)
     * 
     * Which students/groups this assessment is assigned to.
     * 
     * Structure:
     * [
     *   { type: 'student', id: 'student-uuid' },
     *   { type: 'group', id: 'group-uuid' },
     *   { type: 'class', id: 'class-uuid' }
     * ]
     * 
     * Empty array = available to all (public practice)
     */
    assignedTo: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Weight (percentage)
     * 
     * How much this assessment counts toward final grade.
     * Examples:
     * - 5 = 5% of final grade
     * - 20 = 20% of final grade
     * null = not graded or informational only
     */
    weight: {
      type: 'number',
      min: 0,
      max: 100,
      allowNull: true,
    },

    //  ╔═╗╔═╗╔╗╔╔═╗╦╔═╗╦ ╦╦═╗╔═╗╔╦╗╦╔═╗╔╗╔
    //  ║  ║ ║║║║╠╣ ║║ ╦║ ║╠╦╝╠═╣ ║ ║║ ║║║║
    //  ╚═╝╚═╝╝╚╝╚  ╩╚═╝╚═╝╩╚═╩ ╩ ╩ ╩╚═╝╝╚╝

    /**
     * Maximum attempts allowed
     * 
     * How many times can a student take this assessment?
     * - 1 = one attempt only (typical for exams)
     * - 3 = up to 3 attempts (typical for quizzes)
     * - null = unlimited attempts (typical for practice)
     * 
     * Default based on mode:
     * - exam/quiz: 1
     * - practice/learning: null (unlimited)
     */
    maxAttempts: {
      type: 'number',
      min: 1,
      allowNull: true,
    },

    /**
     * Allow retry
     * 
     * Can students retry this assessment?
     * Configurable per-assessment override.
     * 
     * Default based on mode:
     * - exam: false (strict, no retries)
     * - practice/learning: true (retries encouraged)
     * - quiz: depends on context
     */
    allowRetry: {
      type: 'boolean',
      allowNull: true, // null = use mode default
    },

    /**
     * Allow individual problem retry
     * 
     * Can students retry individual problems within same attempt?
     * Different from retrying entire assessment.
     */
    allowProblemRetry: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Attempts count policy
     * 
     * How to handle multiple attempts:
     * - highest: Keep highest score
     * - latest: Keep latest score
     * - average: Average all scores
     * - first: Keep first score only
     */
    attemptCountPolicy: {
      type: 'string',
      isIn: ['highest', 'latest', 'average', 'first'],
      defaultsTo: 'highest',
    },

    /**
     * Minimum score to pass
     * 
     * Passing threshold (0-100).
     * null = no pass/fail threshold
     */
    passingScore: {
      type: 'number',
      min: 0,
      max: 100,
      allowNull: true,
    },

    /**
     * Question count
     * 
     * Total number of questions in this assessment.
     * Configured when assessment is created.
     */
    questionCount: {
      type: 'number',
      min: 1,
      defaultsTo: 1,
    },

    /**
     * Question selection strategy
     * 
     * How questions are chosen:
     * - fixed: Same questions every time (predefined set)
     * - random: Random selection from question bank
     * - adaptive: Questions adapt based on performance
     * - progressive: Generate questions progressively during attempt
     * - smart-pool: 80% from pool + 20% newly generated (cost-effective)
     * - sequential: Questions in specific order
     */
    questionSelectionStrategy: {
      type: 'string',
      isIn: ['fixed', 'random', 'adaptive', 'progressive', 'smart-pool', 'sequential'],
      defaultsTo: 'fixed',
    },

    /**
     * Question generation strategy (JSON)
     * 
     * Controls the 80/20 rule for smart-pool strategy:
     * {
     *   reusePercentage: 80,  // % from existing pool
     *   generatePercentage: 20, // % newly generated
     *   filterCriteria: {
     *     notAttemptedByStudent: true,
     *     minAgeInDays: 30,  // Don't reuse questions created < 30 days ago (freshness)
     *     excludeRecentlyUsed: true
     *   }
     * }
     */
    questionGenerationStrategy: {
      type: 'json',
      defaultsTo: {
        reusePercentage: 80,
        generatePercentage: 20,
        filterCriteria: {
          notAttemptedByStudent: true,
          minAgeInDays: 30,
          excludeRecentlyUsed: true,
        },
      },
    },

    /**
     * Question IDs (JSON array)
     * 
     * For 'fixed' strategy: Exact questions to show.
     * For other strategies: Question pool to select from.
     * 
     * Links to Question model.
     */
    questionIds: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Shuffle questions
     * 
     * Randomize question order for each student?
     */
    shuffleQuestions: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Shuffle answers
     * 
     * Randomize answer choices within questions?
     */
    shuffleAnswers: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Allow review
     * 
     * Can students review their answers before submitting?
     */
    allowReview: {
      type: 'boolean',
      defaultsTo: true,
    },

    /**
     * Show results immediately
     * 
     * Display score/feedback right after submission?
     * false = results released later by educator
     */
    showResultsImmediately: {
      type: 'boolean',
      defaultsTo: true,
    },

    /**
     * Show correct answers
     * 
     * Display correct answers after submission?
     * Typically true for practice, false for exams.
     */
    showCorrectAnswers: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Hints allowed
     * 
     * Can students request hints during assessment?
     * Typically true for learning mode, false for exams.
     */
    hintsAllowed: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Calculator allowed
     * 
     * Can students use calculator?
     */
    calculatorAllowed: {
      type: 'boolean',
      defaultsTo: true,
    },

    /**
     * Resources allowed (JSON array)
     * 
     * What external resources are permitted?
     * Examples:
     * - ['notes', 'textbook']
     * - ['internet', 'calculator']
     * - ['ai-tools'] (for thinking profiling)
     * - [] (no resources - closed book)
     */
    resourcesAllowed: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * AI tools allowed
     * 
     * Can students use AI assistants (ChatGPT, Copilot, etc.)?
     * Important for thinking profiling that assesses AI interaction.
     */
    aiToolsAllowed: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Track AI usage
     * 
     * Should we track and analyze AI tool usage patterns?
     * Used for AI awareness assessment in thinking profiling.
     */
    trackAiUsage: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Conversational mode enabled
     * 
     * Enable chatbot for guided problem-solving conversation.
     * 
     * When enabled:
     * - Student can ask questions while solving
     * - Chatbot provides hints without revealing answer
     * - Conversation is captured for approach analysis
     * - Works with both traditional and thinking-profiling
     * 
     * Use cases:
     * - Practice mode: Help student think through problem
     * - Learning mode: Guide student to correct approach
     * - Diagnostic mode: Understand student's thinking process
     * 
     * NOT recommended for:
     * - Exams: Should test unaided knowledge
     * - High-stakes quizzes: Need authentic assessment
     */
    conversationalMode: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Conversational settings (JSON)
     * 
     * Configuration for chatbot interaction during problem-solving.
     * 
     * {
     *   enableClarificationQuestions: true,  // Can student ask for clarification?
     *   enableHints: true,                   // Can chatbot give hints?
     *   enableApproachGuidance: true,        // Guide thinking process?
     *   enableSolutionReview: true,          // Review before submission?
     *   
     *   hintPolicy: {
     *     maxHintsPerProblem: 3,             // Limit hints
     *     penaltyPerHint: 5,                 // Score reduction per hint (%)
     *     progressiveHints: true,            // Start gentle, get more direct
     *     requireAttemptFirst: true          // Must try before hint
     *   },
     *   
     *   captureStrategy: {
     *     recordFullConversation: true,      // Save all messages
     *     recordThinkingPatterns: true,      // Extract patterns from chat
     *     recordMisconceptions: true,        // Identify wrong assumptions
     *     recordApproachEvolution: true      // Track how thinking changes
     *   },
     *   
     *   chatbotBehavior: {
     *     persona: 'socratic|supportive|minimal',
     *     neverRevealAnswer: true,
     *     encourageExploration: true,
     *     highlightMistakes: 'gentle|direct|after-submission',
     *     askFollowUpQuestions: true
     *   },
     *   
     *   analysisGoals: {
     *     identifyApproach: true,            // What method student uses
     *     trackConfidence: true,             // Hesitation vs certainty
     *     detectStruggles: true,             // Where student gets stuck
     *     evaluateSelfCorrection: true       // Can student fix own errors?
     *   }
     * }
     */
    conversationalSettings: {
      type: 'json',
      defaultsTo: {
        enableClarificationQuestions: true,
        enableHints: true,
        enableApproachGuidance: true,
        enableSolutionReview: true,
        hintPolicy: {
          maxHintsPerProblem: 3,
          penaltyPerHint: 5,
          progressiveHints: true,
          requireAttemptFirst: true,
        },
        captureStrategy: {
          recordFullConversation: true,
          recordThinkingPatterns: true,
          recordMisconceptions: true,
          recordApproachEvolution: true,
        },
        chatbotBehavior: {
          persona: 'socratic',
          neverRevealAnswer: true,
          encourageExploration: true,
          highlightMistakes: 'gentle',
          askFollowUpQuestions: true,
        },
        analysisGoals: {
          identifyApproach: true,
          trackConfidence: true,
          detectStruggles: true,
          evaluateSelfCorrection: true,
        },
      },
    },

    //  ╔═╗╔╦╗╔═╗╔═╗╔╦╗╦╦  ╦╔═╗  ╔═╗╔═╗╔╗╔╔═╗╦═╗╔═╗╔╦╗╦╔═╗╔╗╔
    //  ╠═╣ ║║╠═╣╠═╝ ║ ║╚╗╔╝║╣   ║ ╦║╣ ║║║║╣ ╠╦╝╠═╣ ║ ║║ ║║║║
    //  ╩ ╩═╩╝╩ ╩╩   ╩ ╩ ╚╝ ╚═╝  ╚═╝╚═╝╝╚╝╚═╝╩╚═╩ ╩ ╩ ╩╚═╝╝╚╝

    /**
     * Adaptive settings (JSON)
     * 
     * For adaptive and progressive strategies.
     * Controls how questions adapt during attempt.
     * 
     * {
     *   enabled: true,
     *   startDifficulty: 30,  // Initial difficulty (1-60)
     *   adjustmentStrategy: 'simple|irt',
     *   
     *   // Simple strategy
     *   difficultyStep: 5,  // Adjust by ±5 per answer
     *   minDifficulty: 15,
     *   maxDifficulty: 45,
     *   
     *   // When to generate next question (progressive only)
     *   generateTiming: 'after-submit|after-answer|on-demand',
     *   
     *   // Thinking profiling specific
     *   techniqueCoverage: {
     *     strategy: 'comprehensive|targeted',
     *     targetTechniques: ['ProblemFraming', 'Decomposition'],
     *     minObservationsPerTechnique: 2
     *   }
     * }
     */
    adaptiveSettings: {
      type: 'json',
      defaultsTo: {
        enabled: false,
        startDifficulty: 30,
        adjustmentStrategy: 'simple',
        difficultyStep: 5,
        minDifficulty: 15,
        maxDifficulty: 45,
        generateTiming: 'after-submit',
      },
    },

    //  ╔═╗╔╦╗╔═╗╔╦╗╦ ╦╔═╗  ╔═╗╔╗╔╔╦╗  ╦  ╦╦╔═╗╦╔╗ ╦╦  ╦╔╦╗╦ ╦
    //  ╚═╗ ║ ╠═╣ ║ ║ ║╚═╗  ╠═╣║║║ ║║  ╚╗╔╝║╚═╗║╠╩╗║║  ║ ║ ╚╦╝
    //  ╚═╝ ╩ ╩ ╩ ╩ ╚═╝╚═╝  ╩ ╩╝╚╝═╩╝   ╚╝ ╩╚═╝╩╚═╝╩╩═╝╩ ╩  ╩

    /**
     * Status
     * 
     * Lifecycle status of this assessment:
     * - draft: Being configured, not available yet
     * - active: Available for students
     * - scheduled: Will become active at startDate
     * - closed: No longer accepting submissions
     * - archived: Historical record, not visible
     */
    status: {
      type: 'string',
      isIn: ['draft', 'active', 'scheduled', 'closed', 'archived'],
      defaultsTo: 'draft',
    },

    /**
     * Visibility
     * 
     * Who can see this assessment?
     * - public: Anyone can access (for practice)
     * - assigned: Only assigned students
     * - private: Only creator and admins
     */
    visibility: {
      type: 'string',
      isIn: ['public', 'assigned', 'private'],
      defaultsTo: 'assigned',
    },

    /**
     * Is published
     * 
     * Has this assessment been finalized and released?
     * Prevents further edits once true.
     */
    isPublished: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Published at
     * 
     * When this assessment was published.
     */
    publishedAt: {
      type: 'ref',
      columnType: 'datetime',
      },

    /**
     * Attempt count
     * 
     * How many times students have started this assessment.
     * Updated via Attempt model.
     */
    attemptCount: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Completion count
     * 
     * How many times students have completed this assessment.
     */
    completionCount: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Tags (JSON array)
     * 
     * For categorization and search.
     * Examples: ['algebra', 'midterm', 'group-work']
     */
    tags: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Metadata (JSON)
     * 
     * Flexible field for additional data:
     * - Integration IDs
     * - Custom grading rubrics
     * - Special instructions
     * - Feature flags
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔═╗╔╦╗╔╗ ╔═╗╔╦╗╔═╗
    //  ║╣ ║║║╠╩╗║╣  ║║╚═╗
    //  ╚═╝╩ ╩╚═╝╚═╝═╩╝╚═╝
    // (none - explicit foreign keys only, no ORM associations)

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
    // Apply mode-based defaults if not explicitly set
    if (values.mode) {
      // Retry defaults based on mode
      if (values.allowRetry === null || values.allowRetry === undefined) {
        if (['exam', 'quiz'].includes(values.mode)) {
          values.allowRetry = false; // Strict: no retries
        } else if (['practice', 'learning', 'diagnostic'].includes(values.mode)) {
          values.allowRetry = true; // Flexible: retries allowed
        }
      }

      // Max attempts defaults
      if (!values.maxAttempts) {
        if (values.mode === 'exam') {
          values.maxAttempts = 1; // One shot
        } else if (['quiz', 'homework'].includes(values.mode)) {
          values.maxAttempts = 3; // Limited retries
        }
        // practice, learning: leave as null (unlimited)
      }

      // Adaptive settings for progressive/adaptive strategies
      if (['adaptive', 'progressive'].includes(values.questionSelectionStrategy)) {
        if (!values.adaptiveSettings || !values.adaptiveSettings.enabled) {
          values.adaptiveSettings = {
            ...values.adaptiveSettings,
            enabled: true,
          };
        }
      }
    }

    // Validate timing constraints
    if (values.startDate && values.dueDate) {
      if (new Date(values.startDate) >= new Date(values.dueDate)) {
        throw new Error('Start date must be before due date');
      }
    }

    // Auto-set status based on dates
    if (!values.status || values.status === 'draft') {
      if (values.startDate && new Date(values.startDate) > new Date()) {
        values.status = 'scheduled';
      } else if (values.isPublished) {
        values.status = 'active';
      }
    }

    // Validate assessment type and scenario archetypes
    if (values.assessmentType === 'thinking-profiling' || values.assessmentType === 'hybrid') {
      if (!values.scenarioArchetypeIds || values.scenarioArchetypeIds.length === 0) {
        sails.log.warn('Thinking-profiling assessment created without scenario archetypes');
      }
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Prevent editing published assessments
    if (valuesToSet.isPublished === true && !valuesToSet.publishedAt) {
      valuesToSet.publishedAt = new Date();
    }

    // Validate timing constraints if dates are being updated
    if (valuesToSet.startDate || valuesToSet.dueDate) {
      const startDate = valuesToSet.startDate || this.startDate;
      const dueDate = valuesToSet.dueDate || this.dueDate;

      if (startDate && dueDate && new Date(startDate) >= new Date(dueDate)) {
        throw new Error('Start date must be before due date');
      }
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Check if assessment is currently available
   * 
   * @param {Object} assessment - Assessment record
   * @returns {boolean} Is available now?
   */
  isAvailable: function(assessment) {
    const now = new Date();

    // Must be active
    if (assessment.status !== 'active') {
      return false;
    }

    // Check start date
    if (assessment.startDate && new Date(assessment.startDate) > now) {
      return false;
    }

    // Check due date (if late submissions not allowed)
    if (!assessment.allowLateSubmission && assessment.dueDate && new Date(assessment.dueDate) < now) {
      return false;
    }

    return true;
  },

  /**
   * Check if student can attempt this assessment
   * 
   * @param {Object} assessment - Assessment record
   * @param {number} currentAttempts - Student's current attempt count
   * @returns {boolean} Can student attempt?
   */
  canAttempt: function(assessment, currentAttempts) {
    if (!this.isAvailable(assessment)) {
      return false;
    }

    // Check max attempts
    if (assessment.maxAttempts !== null && currentAttempts >= assessment.maxAttempts) {
      return false;
    }

    return true;
  },

  /**
   * Check if submission is late
   * 
   * @param {Object} assessment - Assessment record
   * @param {Date} submittedAt - Submission timestamp
   * @returns {boolean} Is late?
   */
  isLateSubmission: function(assessment, submittedAt) {
    if (!assessment.dueDate) {
      return false;
    }

    return new Date(submittedAt) > new Date(assessment.dueDate);
  },

  /**
   * Calculate late penalty for score
   * 
   * @param {Object} assessment - Assessment record
   * @param {number} rawScore - Score before penalty
   * @param {Date} submittedAt - Submission timestamp
   * @returns {number} Score after penalty
   */
  applyLatePenalty: function(assessment, rawScore, submittedAt) {
    if (!this.isLateSubmission(assessment, submittedAt)) {
      return rawScore;
    }

    if (!assessment.latePenalty) {
      return rawScore;
    }

    const penaltyMultiplier = (100 - assessment.latePenalty) / 100;
    return Math.max(0, rawScore * penaltyMultiplier);
  },

  /**
   * Check if retry is allowed for this assessment
   * 
   * @param {Object} assessment - Assessment record
   * @returns {boolean} Can student retry?
   */
  isRetryAllowed: function(assessment) {
    // Explicit setting takes precedence
    if (assessment.allowRetry !== null && assessment.allowRetry !== undefined) {
      return assessment.allowRetry;
    }

    // Mode-based defaults
    if (['exam', 'quiz'].includes(assessment.mode)) {
      return false;
    }

    if (['practice', 'learning', 'diagnostic', 'review'].includes(assessment.mode)) {
      return true;
    }

    // Default: no retry for safety
    return false;
  },

  /**
   * Check if student can retry entire assessment
   * 
   * @param {Object} assessment - Assessment record
   * @param {number} currentAttempts - Student's current attempt count
   * @returns {Object} { canRetry, reason }
   */
  canRetryAssessment: function(assessment, currentAttempts) {
    if (!this.isRetryAllowed(assessment)) {
      return { canRetry: false, reason: 'Retries not allowed for this assessment' };
    }

    if (assessment.maxAttempts !== null && currentAttempts >= assessment.maxAttempts) {
      return { canRetry: false, reason: `Maximum attempts (${assessment.maxAttempts}) reached` };
    }

    if (!this.isAvailable(assessment)) {
      return { canRetry: false, reason: 'Assessment is not currently available' };
    }

    return { canRetry: true, reason: null };
  },

  /**
   * Get mode-based default settings
   * 
   * @param {string} mode - Assessment mode
   * @returns {Object} Default settings for mode
   */
  getModeDefaults: function(mode) {
    const defaults = {
      practice: {
        allowRetry: true,
        maxAttempts: null,
        showResultsImmediately: true,
        showCorrectAnswers: true,
        hintsAllowed: true,
        aiToolsAllowed: true,
        conversationalMode: true,  // Enable chatbot for practice
      },
      learning: {
        allowRetry: true,
        maxAttempts: null,
        showResultsImmediately: true,
        showCorrectAnswers: true,
        hintsAllowed: true,
        aiToolsAllowed: false,
        conversationalMode: true,  // Enable chatbot for learning
      },
      quiz: {
        allowRetry: false,
        maxAttempts: 3,
        showResultsImmediately: true,
        showCorrectAnswers: false,
        hintsAllowed: false,
        aiToolsAllowed: false,
        conversationalMode: false,  // No chatbot for quiz
      },
      exam: {
        allowRetry: false,
        maxAttempts: 1,
        showResultsImmediately: false,
        showCorrectAnswers: false,
        hintsAllowed: false,
        aiToolsAllowed: false,
        conversationalMode: false,  // No chatbot for exam
      },
      diagnostic: {
        allowRetry: true,
        maxAttempts: null,
        showResultsImmediately: true,
        showCorrectAnswers: false,
        hintsAllowed: false,
        aiToolsAllowed: false,
        conversationalMode: true,  // Enable for understanding thinking
      },
      adaptive: {
        allowRetry: true,
        maxAttempts: null,
        showResultsImmediately: true,
        showCorrectAnswers: false,
        hintsAllowed: true,
        aiToolsAllowed: false,
        conversationalMode: true,  // Enable for adaptive learning
      },
      homework: {
        allowRetry: true,
        maxAttempts: 3,
        showResultsImmediately: true,
        showCorrectAnswers: false,
        hintsAllowed: true,
        aiToolsAllowed: false,
        conversationalMode: true,  // Enable for homework guidance
      },
      challenge: {
        allowRetry: false,
        maxAttempts: 1,
        showResultsImmediately: true,
        showCorrectAnswers: true,
        hintsAllowed: false,
        aiToolsAllowed: false,
        conversationalMode: false,  // No help for challenges
      },
    };

    return defaults[mode] || defaults.practice;
  },

  /**
   * Check if progressive generation is enabled
   * 
   * @param {Object} assessment - Assessment record
   * @returns {boolean} Is progressive?
   */
  isProgressive: function(assessment) {
    return assessment.questionSelectionStrategy === 'progressive' ||
           (assessment.adaptiveSettings && assessment.adaptiveSettings.enabled);
  },

  /**
   * Check if smart pool strategy is enabled
   * 
   * @param {Object} assessment - Assessment record
   * @returns {boolean} Uses smart pool?
   */
  usesSmartPool: function(assessment) {
    return assessment.questionSelectionStrategy === 'smart-pool';
  },

  /**
   * Get question generation split (reuse vs generate)
   * 
   * @param {Object} assessment - Assessment record
   * @param {number} totalQuestions - Total questions needed
   * @returns {Object} { reuseCount, generateCount }
   */
  getGenerationSplit: function(assessment, totalQuestions) {
    if (!this.usesSmartPool(assessment)) {
      return { reuseCount: totalQuestions, generateCount: 0 };
    }

    const strategy = assessment.questionGenerationStrategy || {};
    const reusePercentage = strategy.reusePercentage || 80;
    const generatePercentage = strategy.generatePercentage || 20;

    const reuseCount = Math.floor((totalQuestions * reusePercentage) / 100);
    const generateCount = totalQuestions - reuseCount;

    return { reuseCount, generateCount };
  },

};

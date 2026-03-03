/**
 * Question.js
 *
 * Represents an individual question/problem/scenario.
 * 
 * KEY CONCEPTS:
 * - Contains the problem statement and structure
 * - Defines answer format and validation rules
 * - Links to topics and difficulty levels
 * - Supports multiple question types
 * - Reusable across multiple assessments
 * 
 * CONSTITUTIONAL PRINCIPLE:
 * Question is the CONTENT - what is being asked.
 * Does NOT contain student responses or evaluations.
 * Those belong in separate Attempt/Response models.
 * 
 * PURPOSE:
 * - Store question content and metadata
 * - Support diverse question formats
 * - Enable question bank/library functionality
 * - Track question usage and effectiveness
 * - Support adaptive difficulty selection
 * 
 * @description :: Question/problem content and configuration
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

const GradingUtil = require('../utils/grading');

module.exports = {

  tableName: 'questions',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Question title/identifier
     * 
     * Short human-readable identifier for educators.
     * Examples:
     * - "Q3.5 - Fraction Addition"
     * - "Logic Puzzle - Bridge Crossing"
     * - "Algorithm Efficiency - Binary Search"
     */
    title: {
      type: 'string',
      required: true,
      maxLength: 200,
    },

    /**
     * Question type
     * 
     * Defines the format and interaction model:
     * 
     * - multiple-choice: Select one from options
     * - multiple-select: Select multiple from options
     * - true-false: Binary choice
     * - short-answer: Brief text response (auto-gradable)
     * - essay: Extended text response (manual grading)
     * - numeric: Number input with tolerance
     * - fill-blank: Complete missing text
     * - matching: Match items from two lists
     * - ordering: Arrange items in correct sequence
     * - code: Write/edit code (with execution)
     * - scenario: Multi-part problem with context
     * - interactive: Custom interactive problem
     */
    type: {
      type: 'string',
      isIn: [
        'multiple-choice',
        'multiple-select',
        'true-false',
        'short-answer',
        'essay',
        'numeric',
        'fill-blank',
        'matching',
        'ordering',
        'code',
        'scenario',
        'code-completion', 
        'code-correction', 
        'code-review', 
        'system-design',
        'scenario-analysis', 
        'debugging', 
        'refactoring',
        'interactive',
      ],
      required: true,
    },

    //  ╔═╗╦ ╦╔═╗╔═╗╔╦╗╦╔═╗╔╗╔  ╔═╗╔═╗╔╗╔╔╦╗╔═╗╔╗╔╔╦╗
    //  ║═╬╗║ ║║╣ ╚═╗ ║ ║║ ║║║║  ║  ║ ║║║║ ║ ║╣ ║║║ ║ 
    //  ╚═╝╚╚═╝╚═╝╚═╝ ╩ ╩╚═╝╝╚╝  ╚═╝╚═╝╝╚╝ ╩ ╚═╝╝╚╝ ╩ 

    /**
     * Problem statement (main question text)
     * 
     * The core problem/question being asked.
     * Supports rich text/markdown formatting.
     * 
     * Example:
     * "A train travels 120 km in 2 hours. What is its average speed?"
     */
    problemStatement: {
      type: 'string',
      columnType: 'text',
      required: true,
    },

    /**
     * Context/scenario description
     * 
     * Additional background information or story setup.
     * Shown before the problem statement.
     * 
     * Example:
     * "Maria is planning a road trip across the country. She needs to calculate..."
     */
    context: {
      type: 'string',
      columnType: 'text',
      allowNull: true,
    },

    /**
     * Instructions
     * 
     * How to approach or answer the question.
     * Clarifications on format, constraints, etc.
     * 
     * Example:
     * "Show all work. Round to 2 decimal places."
     */
    instructions: {
      type: 'string',
      columnType: 'text',
      allowNull: true,
    },

    /**
     * Media attachments (JSON array)
     * 
     * Images, diagrams, audio, video to accompany question.
     * 
     * Structure:
     * [
     *   {
     *     type: 'image',
     *     url: 'https://...',
     *     alt: 'Diagram of triangle',
     *     caption: 'Figure 1: Right triangle ABC'
     *   },
     *   {
     *     type: 'video',
     *     url: 'https://...',
     *     duration: 120
     *   }
     * ]
     */
    mediaAttachments: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    //  ╔═╗╔╗╔╔═╗╦ ╦╔═╗╦═╗  ╔═╗╔═╗╔╦╗╦╔═╗╔╗╔╔═╗
    //  ╠═╣║║║╚═╗║║║║╣ ╠╦╝  ║ ║╠═╝ ║ ║║ ║║║║╚═╗
    //  ╩ ╩╝╚╝╚═╝╚╩╝╚═╝╩╚═  ╚═╝╩   ╩ ╩╚═╝╝╚╝╚═╝

    /**
     * Answer options (JSON array)
     * 
     * For multiple-choice, multiple-select, true-false, matching, etc.
     * 
     * Structure varies by question type:
     * 
     * Multiple Choice/Select:
     * [
     *   { id: 'a', text: 'Option A', isCorrect: false },
     *   { id: 'b', text: 'Option B', isCorrect: true },
     *   { id: 'c', text: 'Option C', isCorrect: false }
     * ]
     * 
     * Matching:
     * {
     *   prompts: [
     *     { id: '1', text: 'Python' },
     *     { id: '2', text: 'Java' }
     *   ],
     *   responses: [
     *     { id: 'a', text: 'Interpreted', matchesPromptId: '1' },
     *     { id: 'b', text: 'Compiled', matchesPromptId: '2' }
     *   ]
     * }
     * 
     * Ordering:
     * [
     *   { id: '1', text: 'Step A', correctOrder: 2 },
     *   { id: '2', text: 'Step B', correctOrder: 1 },
     *   { id: '3', text: 'Step C', correctOrder: 3 }
     * ]
     */
    answerOptions: {
      type: 'json',
      defaultsTo: [],
    },

    /**
     * Correct answer (JSON)
     * 
     * The correct answer(s) in format appropriate to question type.
     * 
     * Multiple Choice: { selectedId: 'b' }
     * Multiple Select: { selectedIds: ['a', 'c'] }
     * True/False: { value: true }
     * Short Answer: { text: 'photosynthesis', caseSensitive: false }
     * Numeric: { value: 60, tolerance: 0.1, unit: 'km/h' }
     * Fill Blank: { blanks: ['word1', 'word2'] }
     * Matching: { pairs: [{ promptId: '1', responseId: 'a' }] }
     * Ordering: { sequence: ['2', '1', '3'] }
     * Code: { code: 'def solution()...', expectedOutput: '42' }
     */
    correctAnswer: {
      type: 'json',
      required: true,
    },

    /**
     * Alternative acceptable answers (JSON array)
     * 
     * For questions with multiple valid answers.
     * Each element has same structure as correctAnswer.
     * 
     * Example for short answer:
     * [
     *   { text: 'H2O', caseSensitive: false },
     *   { text: 'water', caseSensitive: false }
     * ]
     */
    alternativeAnswers: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Answer validation rules (JSON)
     * 
     * Additional rules for validating answers.
     * 
     * Examples:
     * {
     *   minLength: 50,           // For essays
     *   maxLength: 500,
     *   allowedChars: 'a-zA-Z0-9', // For short answers
     *   regex: '^[0-9]{3}-[0-9]{4}$',
     *   mustContain: ['photosynthesis', 'chlorophyll']
     * }
     */
    answerValidationRules: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔═╗╦  ╦╔═╗╦  ╦ ╦╔═╗╔╦╗╦╔═╗╔╗╔  ╔═╗╦═╗╦╔╦╗╔═╗╦═╗╦╔═╗
    //  ║╣ ╚╗╔╝╠═╣║  ║ ║╠═╣ ║ ║║ ║║║║  ║  ╠╦╝║ ║ ║╣ ╠╦╝║╠═╣
    //  ╚═╝ ╚╝ ╩ ╩╩═╝╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝  ╚═╝╩╚═╩ ╩ ╚═╝╩╚═╩╩ ╩

    /**
     * Assessment intent (JSON)
     * 
     * Defines what this question is trying to assess and how to evaluate it.
     * Used by ResponseEvaluationService to determine scoring criteria.
     * 
     * Structure:
     * {
     *   primarySkill: string,                    // Main skill being tested
     *   secondarySkills: [...],                  // Additional skills
     *   
     *   evaluationWeightage: {
     *     content: 50,                           // Correctness/coverage weight (0-100)
     *     communication: 50                       // Clarity/structure weight (0-100)
     *   },
     *   
     *   contentCriteria: {
     *     requiredPoints: [                      // Must-have concepts for full credit
     *       {
     *         point: 'Define photosynthesis',
     *         weight: 30,
     *         keywords: ['light', 'energy', 'glucose']
     *       },
     *       {
     *         point: 'Explain chlorophyll role',
     *         weight: 40,
     *         keywords: ['absorb', 'light', 'green']
     *       }
     *     ],
     *     optionalPoints: [                      // Bonus points for depth
     *       {
     *         point: 'Mention cellular location',
     *         bonusWeight: 10,
     *         keywords: ['chloroplast']
     *       }
     *     ],
     *     commonMisconceptions: [                // Penalty if present
     *       'Plants breathe CO2',
     *       'Only occurs in daytime'
     *     ]
     *   },
     *   
     *   communicationCriteria: {
     *     clarity: 25,                           // Easy to understand (0-100)
     *     structure: 25,                         // Logical flow (0-100)
     *     coherence: 25,                         // Ideas connected (0-100)
     *     conciseness: 25                        // Not unnecessarily verbose (0-100)
     *   },
     *   
     *   languageFlexibility: {
     *     allowMultipleLanguages: true,          // Accept answers in any language
     *     penalizeGrammar: false,                // Unless testing language itself
     *     focusOnMeaning: true                   // Prioritize understanding over phrasing
     *   }
     * }
     * 
     * Examples by question type:
     * 
     * Math Problem:
     * {
     *   primarySkill: 'algebraic_manipulation',
     *   evaluationWeightage: { content: 90, communication: 10 },
     *   contentCriteria: { requiredPoints: [{ point: 'Correct answer', weight: 100 }] }
     * }
     * 
     * Essay Question:
     * {
     *   primarySkill: 'critical_thinking',
     *   evaluationWeightage: { content: 40, communication: 60 },
     *   communicationCriteria: { clarity: 30, structure: 30, coherence: 30, conciseness: 10 }
     * }
     * 
     * Code Question:
     * {
     *   primarySkill: 'algorithm_implementation',
     *   evaluationWeightage: { content: 70, communication: 30 },
     *   contentCriteria: { requiredPoints: [{ point: 'Correct logic', weight: 80 }] },
     *   communicationCriteria: { clarity: 60, structure: 40 }  // Code readability
     * }
     */
    assessmentIntent: {
      type: 'json',
      defaultsTo: {},
      columnType: 'json',
    },

    /**
     * Evaluation rubric (JSON)
     * 
     * Detailed scoring rubric for subjective questions.
     * Alternative to assessmentIntent for more structured evaluation.
     * 
     * Structure:
     * {
     *   scoringType: 'holistic' | 'analytic',
     *   
     *   // Holistic scoring (single overall score)
     *   levels: [
     *     {
     *       score: 5,
     *       label: 'Exemplary',
     *       description: 'Demonstrates comprehensive understanding...'
     *     },
     *     {
     *       score: 4,
     *       label: 'Proficient',
     *       description: 'Shows solid understanding...'
     *     }
     *   ],
     *   
     *   // Analytic scoring (multiple criteria)
     *   criteria: [
     *     {
     *       name: 'Understanding',
     *       weight: 40,
     *       levels: [
     *         { score: 5, description: 'Deep understanding' },
     *         { score: 4, description: 'Good understanding' }
     *       ]
     *     },
     *     {
     *       name: 'Communication',
     *       weight: 30,
     *       levels: [...]
     *     }
     *   ]
     * }
     */
    evaluationRubric: {
      type: 'json',
      columnType: 'json',
    },

    /**
     * Auto-gradable
     * 
     * Can this question be automatically graded?
     * true: multiple-choice, numeric, matching, etc.
     * false: essay, complex code, etc. (requires manual review or AI grading)
     */
    autoGradable: {
      type: 'boolean',
      defaultsTo: true,
    },

    /**
     * Points possible
     * 
     * Maximum points for this question.
     * Used for weighted scoring.
     */
    points: {
      type: 'number',
      min: 0,
      defaultsTo: 1,
    },

    /**
     * Partial credit allowed
     * 
     * Can students receive partial points?
     * Applicable to multiple-select, matching, multi-part, etc.
     */
    partialCreditAllowed: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Partial credit rules (JSON)
     * 
     * How to calculate partial credit.
     * 
     * Example for multiple-select:
     * {
     *   strategy: 'per-correct-option',
     *   deductForIncorrect: true,
     *   minScore: 0
     * }
     */
    partialCreditRules: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔═╗═╗ ╦╔═╗╦  ╔═╗╔╗╔╔═╗╔╦╗╦╔═╗╔╗╔
    //  ║╣ ╔╩╦╝╠═╝║  ╠═╣║║║╠═╣ ║ ║║ ║║║║
    //  ╚═╝╩ ╚═╩  ╩═╝╩ ╩╝╚╝╩ ╩ ╩ ╩╚═╝╝╚╝

    /**
     * Explanation/rationale
     * 
     * Why the correct answer is correct.
     * Shown after submission (if configured in Assessment).
     */
    explanation: {
      type: 'string',
      columnType: 'text',
      allowNull: true,
    },

    /**
     * Hints (JSON array)
     * 
     * Progressive hints students can request.
     * Each hint may have a point penalty.
     * 
     * [
     *   {
     *     level: 1,
     *     text: 'Think about the formula: distance = speed × time',
     *     pointsPenalty: 0.1
     *   },
     *   {
     *     level: 2,
     *     text: 'Rearrange to solve for speed: speed = distance ÷ time',
     *     pointsPenalty: 0.3
     *   }
     * ]
     */
    hints: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Solution steps (JSON array)
     * 
     * Step-by-step solution walkthrough.
     * Useful for learning mode.
     * 
     * [
     *   { step: 1, text: 'Identify known values: d=120km, t=2h' },
     *   { step: 2, text: 'Apply formula: v = d/t' },
     *   { step: 3, text: 'Calculate: v = 120/2 = 60 km/h' }
     * ]
     */
    solutionSteps: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Related concepts (JSON array)
     * 
     * Topics/concepts this question tests.
     * Links to learning resources.
     * 
     * ['velocity', 'distance-time-relationship', 'unit-conversion']
     */
    relatedConcepts: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    //  ╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Topic ID
     * 
     * Primary topic this question belongs to.
     * Links to Topic model.
     */
    topicId: {
      type: 'string',
      required: true,
    },

    /**
     * Secondary topics (JSON array)
     * 
     * Additional topics this question covers.
     * For cross-topic questions.
     */
    secondaryTopicIds: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    subTopics: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Difficulty level (1-60)
     * 
     * Links to grading utility mapping.
     * Determines appropriate grade level and challenge.
     */
    difficultyLevel: {
      type: 'number',
      required: true,
    },

    /**
     * Cognitive complexity
     * 
     * Bloom's taxonomy level or similar:
     * - remember: Recall facts
     * - understand: Explain ideas
     * - apply: Use knowledge in new situations
     * - analyze: Break down and examine
     * - evaluate: Make judgments
     * - create: Produce new work
     */
    cognitiveComplexity: {
      type: 'string',
      isIn: ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'],
      allowNull: true,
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
     * Estimated time (seconds)
     * 
     * Expected time to complete this question.
     * Used for assessment time estimates.
     */
    estimatedTime: {
      type: 'number',
      min: 0,
      allowNull: true,
    },

    /**
     * Prerequisites (JSON array)
     * 
     * Concepts/skills students should know first.
     * Links to other questions or topics.
     * 
     * ['basic-algebra', 'unit-conversion']
     */
    prerequisites: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    resourcePolicy: {
      type: 'json',
      defaultsTo: {
        allowCalculator: true,
        allowFormulas: true,
        allowInternet: false,
        allowAI: false,
        allowNotes: true,
        mustShowWork: true
      }
    },

    //  ╔═╗╦═╗╔═╗╔═╗╔╦╗╔═╗╦═╗  ╔╦╗╔═╗╔╦╗╔═╗
    //  ║  ╠╦╝║╣ ╠═╣ ║ ║ ║╠╦╝  ║║║║╣  ║ ╠═╣
    //  ╚═╝╩╚═╚═╝╩ ╩ ╩ ╚═╝╩╚═  ╩ ╩╚═╝ ╩ ╩ ╩

    /**
     * Created by (educator/admin user ID)
     * 
     * Who created this question.
     * Links to AppUser with role 'educator' or 'admin'
     */
    createdBy: {
      type: 'string',
      required: true,
    },

    /**
     * Source
     * 
     * Where this question came from.
     * Examples:
     * - "Textbook: Algebra 1, Chapter 5, Problem 23"
     * - "Original - Dr. Smith"
     * - "Adapted from SAT Practice Test 3"
     */
    source: {
      type: 'string',
      maxLength: 500,
      allowNull: true,
    },

    /**
     * Status
     * 
     * Lifecycle status:
     * - draft: Being created/edited
     * - review: Ready for review
     * - approved: Reviewed and approved for use
     * - active: In use in assessments
     * - retired: No longer in use
     * - flagged: Needs revision
     */
    status: {
      type: 'string',
      isIn: ['draft', 'review', 'approved', 'active', 'retired', 'flagged'],
      defaultsTo: 'draft',
    },

    /**
     * Visibility
     * 
     * Who can see/use this question:
     * - private: Only creator
     * - shared: Specific users/groups
     * - public: Question bank available to all educators
     */
    visibility: {
      type: 'string',
      isIn: ['private', 'shared', 'public'],
      defaultsTo: 'private',
    },

    /**
     * Version
     * 
     * Version number for tracking edits.
     * Incremented when significant changes are made.
     */
    version: {
      type: 'number',
      min: 1,
      defaultsTo: 1,
    },

    /**
     * Parent question ID
     * 
     * Multi-purpose linking field:
     * 
     * 1. VERSION TRACKING: Links to original question for version history
     * 2. PARENT-CHILD STRUCTURE: Links sub-questions to parent scenario
     * 
     * Use Case 1 - Versioning:
     * When creating a revised version of a question, set this to the 
     * original question's ID.
     * 
     * Use Case 2 - Multi-part Questions (RECOMMENDED):
     * - Create a parent question with type 'scenario' containing passage/context
     * - Create child questions that link to parent via this field
     * - Parent has no answer (correctAnswer: null, points: 0, autoGradable: false)
     * - Each child is independently gradable with its own type/answers/points
     * 
     * Example Structure:
     * Parent (type: 'scenario'):
     *   - Contains reading passage, experiment description, or problem setup
     *   - parentQuestionId: null
     * 
     * Child 1 (type: 'multiple-choice'):
     *   - "What is the main idea?"
     *   - parentQuestionId: <parent-id>
     * 
     * Child 2 (type: 'short-answer'):
     *   - "Cite evidence..."
     *   - parentQuestionId: <parent-id>
     * 
     * Benefits:
     * - Reusable passages with different question sets
     * - Independent analytics per sub-question
     * - Flexible difficulty levels per sub-question
     * - Different question types per sub-question
     * - Easier to modify individual parts
     */
    parentQuestionId: {
      type: 'string',
      allowNull: true,
    },

    //  ╦ ╦╔═╗╔═╗╔═╗╔═╗  ╔╦╗╔═╗╔╦╗╦═╗╦╔═╗╔═╗
    //  ║ ║╚═╗╠═╣║ ╦║╣   ║║║║╣  ║ ╠╦╝║║  ╚═╗
    //  ╚═╝╚═╝╩ ╩╚═╝╚═╝  ╩ ╩╚═╝ ╩ ╩╚═╩╚═╝╚═╝

    /**
     * Times used
     * 
     * How many assessments include this question.
     */
    timesUsed: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Times attempted
     * 
     * How many times students have attempted this question.
     */
    timesAttempted: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Times correct
     * 
     * How many times students answered correctly.
     */
    timesCorrect: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Average score
     * 
     * Mean score across all attempts (0-1 scale).
     * Updated as attempts are recorded.
     */
    averageScore: {
      type: 'number',
      min: 0,
      max: 1,
      defaultsTo: 0,
    },

    /**
     * Average time (seconds)
     * 
     * Mean time taken to answer across all attempts.
     */
    averageTime: {
      type: 'number',
      min: 0,
      defaultsTo: 0,
    },

    /**
     * Discrimination index
     * 
     * Statistical measure of question quality (-1 to +1).
     * Positive = good performers answer correctly more often.
     * Used for question refinement.
     */
    discriminationIndex: {
      type: 'number',
      min: -1,
      max: 1,
      allowNull: true,
    },

    /**
     * Last used date
     * 
     * When this question was last included in an assessment.
     */
    lastUsedAt: {
      type: 'ref',
      columnType: 'datetime',
      },

    //  ╔═╗╔╦╗╦ ╦╔═╗╦═╗
    //  ║ ║ ║ ╠═╣║╣ ╠╦╝
    //  ╚═╝ ╩ ╩ ╩╚═╝╩╚═

    /**
     * Tags (JSON array)
     * 
     * For categorization, search, and filtering.
     * Examples: ['word-problems', 'graphs', 'real-world']
     */
    tags: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Language
     * 
     * Primary language of question content.
     */
    language: {
      type: 'string',
      isIn: ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa'],
      defaultsTo: 'en',
    },

    /**
     * Translations (JSON)
     * 
     * Question content in other languages.
     * 
     * {
     *   'hi': { problemStatement: '...', answerOptions: [...] },
     *   'ta': { problemStatement: '...', answerOptions: [...] }
     * }
     */
    translations: {
      type: 'json',
      defaultsTo: {},
    },

    /**
     * Accessibility features (JSON)
     * 
     * Special accommodations or features.
     * 
     * {
     *   screenReaderText: 'Alternative text for diagrams',
     *   audioVersion: 'https://...',
     *   simplifiedLanguage: true,
     *   extendedTime: 1.5  // multiplier
     * }
     */
    accessibilityFeatures: {
      type: 'json',
      defaultsTo: {},
    },

    /**
     * Metadata (JSON)
     * 
     * Flexible field for additional data:
     * - Standards alignment (Common Core, etc.)
     * - Copyright information
     * - Custom attributes
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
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
    // Set autoGradable based on question type
    if (values.autoGradable === undefined) {
      const manualGradingTypes = ['essay', 'code', 'interactive'];
      values.autoGradable = !manualGradingTypes.includes(values.type);
    }

    // Validate answer options match question type
    Question._validateAnswerStructure(values);

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Increment version if significant fields changed
    const significantFields = ['problemStatement', 'correctAnswer', 'answerOptions', 'difficultyLevel'];
    const hasSignificantChange = Object.keys(valuesToSet).some(key => significantFields.includes(key));

    if (hasSignificantChange && !valuesToSet.version) {
      valuesToSet.version = (valuesToSet.version || 1) + 1;
    }

    // Validate answer structure if changed
    if (valuesToSet.answerOptions || valuesToSet.correctAnswer || valuesToSet.type) {
      Question._validateAnswerStructure({
        type: valuesToSet.type,
        answerOptions: valuesToSet.answerOptions,
        correctAnswer: valuesToSet.correctAnswer,
      });
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Validate answer structure matches question type
   * @private
   */
  _validateAnswerStructure: function(values) {
    const { type, answerOptions, correctAnswer } = values;

    // Multiple choice/select must have options
    if (['multiple-choice', 'multiple-select', 'true-false'].includes(type)) {
      if (!answerOptions || !Array.isArray(answerOptions) || answerOptions.length === 0) {
        throw new Error(`Question type ${type} requires answerOptions array`);
      }
    }

    // True/false must have exactly 2 options
    if (type === 'true-false' && answerOptions.length !== 2) {
      throw new Error('True/false questions must have exactly 2 options');
    }

    // Correct answer must be provided
    if (!correctAnswer) {
      throw new Error('correctAnswer is required');
    }

    return true;
  },

  /**
   * Calculate success rate
   * 
   * @param {Object} question - Question record
   * @returns {number} Success rate (0-1)
   */
  getSuccessRate: function(question) {
    if (question.timesAttempted === 0) {
      return 0;
    }
    return question.timesCorrect / question.timesAttempted;
  },

  /**
   * Check if question is appropriate for grade level
   *
   * @param {Object} question - Question record
   * @param {string} gradeCode - Grade code from grading.js (e.g. 'GRADE_6')
   * @returns {boolean} Is appropriate?
   */
  isAppropriateForGrade: function(question, gradeCode) {
    if (!question.targetGrade) {
      return true; // No restriction
    }

    // Compare by numeric order from GRADES registry — allow +/- 1 level flexibility
    try {
      const questionOrder = GradingUtil.getGradeByCode(question.targetGrade).order;
      const targetOrder   = GradingUtil.getGradeByCode(gradeCode).order;
      return Math.abs(questionOrder - targetOrder) <= 1;
    } catch (e) {
      return false;
    }
  },

  /**
   * Update usage statistics
   * 
   * @param {string} questionId - Question ID
   * @param {Object} attemptData - Attempt result data
   */
  updateStatistics: async function(questionId, attemptData) {
    const question = await Question.findOne({ id: questionId });
    if (!question) {
      throw new Error('Question not found');
    }

    const timesAttempted = question.timesAttempted + 1;
    const timesCorrect = question.timesCorrect + (attemptData.isCorrect ? 1 : 0);
    
    // Update average score (running average)
    const newScore = attemptData.score || 0;
    const averageScore = (question.averageScore * question.timesAttempted + newScore) / timesAttempted;

    // Update average time
    const newTime = attemptData.timeSpent || 0;
    const averageTime = (question.averageTime * question.timesAttempted + newTime) / timesAttempted;

    await Question.updateOne({ id: questionId }).set({
      timesAttempted,
      timesCorrect,
      averageScore: Math.round(averageScore * 1000) / 1000, // 3 decimal places
      averageTime: Math.round(averageTime),
      lastUsedAt: new Date(),
    });
  },

  /**
   * Get question with appropriate difficulty
   * 
   * @param {string} topicId - Topic ID
   * @param {number} targetDifficulty - Desired difficulty (1-60)
   * @param {number} tolerance - Acceptable range (+/-)
   * @returns {Promise<Object>} Question record
   */
  findByDifficulty: async function(topicId, targetDifficulty, tolerance = 5) {
    const minDiff = Math.max(1, targetDifficulty - tolerance);
    const maxDiff = Math.min(60, targetDifficulty + tolerance);

    const questions = await Question.find({
      topicId,
      difficultyLevel: { '>=': minDiff, '<=': maxDiff },
      status: 'active',
    });

    if (questions.length === 0) {
      return null;
    }

    // Prefer questions closer to target difficulty
    questions.sort((a, b) => {
      const diffA = Math.abs(a.difficultyLevel - targetDifficulty);
      const diffB = Math.abs(b.difficultyLevel - targetDifficulty);
      return diffA - diffB;
    });

    return questions[0];
  },

  /**
   * Find all child questions for a parent question
   * 
   * Use this to retrieve sub-questions linked to a parent scenario.
   * Useful for:
   * - Reading comprehension passages with multiple questions
   * - Multi-step math problems
   * - Science experiments with observation + analysis questions
   * - Essays with outline + draft + final submission parts
   * 
   * @param {string} parentQuestionId - Parent question ID
   * @param {Object} options - Query options
   * @param {string} options.status - Filter by status (default: 'active')
   * @param {string} options.sort - Sort field (default: 'title ASC')
   * @returns {Promise<Array>} Array of child question records
   * 
   * @example
   * // Get all active sub-questions for a reading passage
   * const children = await Question.findChildQuestions('passage-uuid-123');
   * 
   * // Get all sub-questions regardless of status
   * const allChildren = await Question.findChildQuestions('passage-uuid-123', { 
   *   status: null 
   * });
   * 
   * // Get sub-questions sorted by difficulty
   * const sortedChildren = await Question.findChildQuestions('passage-uuid-123', { 
   *   sort: 'difficultyLevel ASC' 
   * });
   */
  findChildQuestions: async function(parentQuestionId, options = {}) {
    const { status = 'active', sort = 'title ASC' } = options;

    const criteria = {
      parentQuestionId: parentQuestionId,
    };

    // Add status filter if specified
    if (status !== null) {
      criteria.status = status;
    }

    const children = await Question.find(criteria).sort(sort);

    return children;
  },

  /**
   * Check if question is a parent (has children)
   * 
   * @param {string} questionId - Question ID to check
   * @returns {Promise<boolean>} True if question has children
   */
  hasChildren: async function(questionId) {
    const count = await Question.count({
      parentQuestionId: questionId,
    });

    return count > 0;
  },

  /**
   * Get complete question set (parent + children)
   * 
   * Retrieves parent question and all its children in one call.
   * Useful for displaying multi-part questions.
   * 
   * @param {string} parentQuestionId - Parent question ID
   * @returns {Promise<Object>} Object with parent and children
   * 
   * @example
   * const questionSet = await Question.getQuestionSet('passage-uuid-123');
   * // Returns:
   * // {
   * //   parent: { id: 'passage-uuid-123', type: 'scenario', ... },
   * //   children: [
   * //     { id: 'q1', parentQuestionId: 'passage-uuid-123', ... },
   * //     { id: 'q2', parentQuestionId: 'passage-uuid-123', ... }
   * //   ]
   * // }
   */
  getQuestionSet: async function(parentQuestionId) {
    const parent = await Question.findOne({ id: parentQuestionId });
    
    if (!parent) {
      throw new Error('Parent question not found');
    }

    const children = await this.findChildQuestions(parentQuestionId);

    return {
      parent,
      children,
      totalPoints: children.reduce((sum, child) => sum + (child.points || 0), 0),
      totalEstimatedTime: children.reduce((sum, child) => sum + (child.estimatedTime || 0), 0),
      childCount: children.length,
    };
  },

  /**
   * customToJSON
   *
   * Called by Waterline whenever a Question record is serialized to JSON
   * (both single findOne and list find results, including res.json() responses).
   *
   * Enriches the record with human-readable grading context derived from
   * difficultyLevel using GradingUtil.getGradeAndProficiency():
   *
   *   age             — age range string, e.g. "12-14"
   *   stage           — learner stage, e.g. "SCHOOL", "UNDERGRAD"
   *   proficiencyLevel — numeric level 1-5
   *   proficiencyLabel — e.g. "Novice", "Competent", "Expert"
   *
   * These are virtual/computed fields — they are never stored in the DB.
   */
  customToJSON: function () {
    const obj = Object.assign({}, this);

    if (typeof obj.difficultyLevel === 'number') {
      try {
        const grading = GradingUtil.getGradeAndProficiency(obj.difficultyLevel);
        obj.age              = grading.age;
        obj.stage            = grading.stage;
        obj.proficiencyLevel = grading.proficiencyLevel;
        obj.proficiencyLabel = grading.proficiencyLabel;
      } catch (e) {
        // difficultyLevel out of valid range — skip enrichment gracefully
        sails.log.warn(`Question.customToJSON: could not enrich difficultyLevel=${obj.difficultyLevel}: ${e.message}`);
      }
    }

    return obj;
  },

};

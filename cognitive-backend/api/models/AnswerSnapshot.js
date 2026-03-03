/**
 * AnswerSnapshot.js
 *
 * Raw evidence capture of student responses.
 * 
 * KEY CONCEPTS:
 * - Immutable record of what student submitted
 * - Stores complete interaction history as JSON
 * - Evidence for evaluation and analysis
 * - NOT evaluation itself - just the raw data
 * 
 * CONSTITUTIONAL PRINCIPLE:
 * AnswerSnapshot is EVIDENCE - what the student did.
 * Does NOT contain scores, judgments, or evaluations.
 * Those belong in separate Evaluation model.
 * 
 * PURPOSE:
 * - Preserve complete record of student work
 * - Support both traditional and thinking profiling assessments
 * - Enable re-evaluation with different criteria
 * - Provide audit trail for academic integrity
 * - Capture conversation-based interactions
 * 
 * @description :: Raw JSON evidence of student responses
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'answer_snapshots',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Problem ID (Question ID)
     * 
     * Links to Question model.
     * Identifies which problem this response addresses.
     */
    problemId: {
      type: 'string',
      required: true,
      columnName: 'problem_id',
    },

    /**
     * User ID (Student ID)
     * 
     * Links to Student model.
     * Identifies who submitted this response.
     */
    userId: {
      type: 'string',
      required: true,
      columnName: 'user_id',
    },

    /**
     * Attempt number
     * 
     * Sequential attempt counter for this student on this problem.
     * Allows tracking improvement across multiple attempts.
     * 
     * Examples:
     * - First attempt: 1
     * - Second attempt: 2
     * - Third attempt: 3
     */
    attemptNumber: {
      type: 'number',
      required: true,
      min: 1,
      columnName: 'attempt_number',
    },

    //  ╦═╗╔═╗╔═╗╔═╗╔═╗╔╗╔╔═╗╔═╗  ╔╦╗╔═╗╔╦╗╔═╗
    //  ╠╦╝║╣ ╚═╗╠═╝║ ║║║║╚═╗║╣    ║║╠═╣ ║ ╠═╣
    //  ╩╚═╚═╝╚═╝╩  ╚═╝╝╚╝╚═╝╚═╝  ═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Response (JSON)
     * 
     * Complete raw response data.
     * Structure varies by assessment type and question type.
     * 
     * IMMUTABLE EVIDENCE - captures everything student submitted.
     * 
     * Contains:
     * - solutionText: Final solution/answer text
     * - structuredAnswers: Type-specific answer data
     * - selectedTechniques: Techniques/approaches student indicated using
     * - clarificationInteractions: Conversation history for thinking profiling
     * - submissionTimestamps: Timing information
     * 
     * See field documentation below for detailed structure.
     */
    response: {
      type: 'json',
      required: true,
      columnType: 'json',
    },

    /**
     * Solution text
     * 
     * Final answer/solution as text.
     * 
     * Traditional assessment:
     * - For multiple-choice: Option ID or text
     * - For short-answer: Text response
     * - For essay: Complete essay text
     * - For numeric: Number with unit
     * - For code: Code solution
     * 
     * Thinking profiling:
     * - Final proposed solution after clarification
     * - May include justification/reasoning
     * 
     * Stored in response.solutionText
     */
    // (Documented as part of response JSON structure)

    /**
     * Structured answers (JSON)
     * 
     * Type-specific answer data matching question type.
     * 
     * Multiple Choice:
     * { selectedId: 'b', selectedText: 'Option B' }
     * 
     * Multiple Select:
     * { selectedIds: ['a', 'c'], selectedTexts: ['Option A', 'Option C'] }
     * 
     * True/False:
     * { value: true }
     * 
     * Numeric:
     * { value: 42, unit: 'meters', workShown: '...' }
     * 
     * Matching:
     * { pairs: [{ promptId: '1', responseId: 'a' }] }
     * 
     * Ordering:
     * { sequence: ['2', '1', '3'] }
     * 
     * Code:
     * { code: 'def solution()...', language: 'python', executionOutput: '...' }
     * 
     * Essay/Short Answer:
     * { text: '...', wordCount: 234, draftVersions: [...] }
     * 
     * Stored in response.structuredAnswers
     */
    // (Documented as part of response JSON structure)

    /**
     * Selected techniques (JSON array)
     * 
     * Student-indicated techniques or approaches used.
     * Particularly relevant for thinking profiling.
     * 
     * Examples:
     * - ['requirement-gathering', 'constraint-identification']
     * - ['problem-decomposition', 'systematic-approach']
     * - ['stakeholder-communication', 'assumption-validation']
     * 
     * Traditional assessment:
     * - Problem-solving strategies used (visual, algebraic, guess-and-check)
     * - Tools utilized (calculator, scratch paper, diagram)
     * 
     * Thinking profiling:
     * - Cognitive techniques demonstrated
     * - Approaches explicitly stated by student
     * - Links to scenario archetype intents
     * 
     * Stored in response.selectedTechniques
     */
    // (Documented as part of response JSON structure)

    /**
     * Clarification interactions (JSON array)
     * 
     * Conversation history between student and AI chatbot.
     * 
     * USAGE SCENARIOS:
     * 
     * 1. THINKING PROFILING (primary use):
     *    - Complete dialogue with AI stakeholder
     *    - Student explores problem requirements
     *    - Reveals thinking patterns and approach
     * 
     * 2. TRADITIONAL WITH CONVERSATIONAL MODE (new):
     *    - Guided problem-solving conversation
     *    - Student asks questions, chatbot provides hints
     *    - Captures approach without revealing answer
     *    - Socratic guidance toward solution
     * 
     * 3. TRADITIONAL WITHOUT CONVERSATION:
     *    - Empty array or only hint requests
     *    - Direct answer submission
     * 
     * Structure:
     * [
     *   {
     *     speaker: 'student',
     *     message: 'What age group is this for?',
     *     timestamp: '2026-01-26T10:15:23Z',
     *     metadata: {
     *       messageType: 'clarification-question|hint-request|approach-question',
     *       context: 'before-attempt|during-attempt|review',
     *       hintLevel: 1,  // If hint request
     *       penaltyApplied: 5  // % penalty for hint
     *     }
     *   },
     *   {
     *     speaker: 'system',
     *     message: 'We need this for K-12 students',
     *     timestamp: '2026-01-26T10:15:45Z',
     *     metadata: {
     *       responseType: 'factual-answer|socratic-question|gentle-hint|redirect',
     *       revealedAnswer: false,  // Never true in conversational mode
     *       guidanceLevel: 'minimal|moderate|substantial'
     *     }
     *   },
     *   {
     *     speaker: 'student',
     *     message: 'So I should start by defining the variables?',
     *     timestamp: '2026-01-26T10:16:12Z',
     *     metadata: {
     *       messageType: 'approach-validation',
     *       showsUnderstanding: true,
     *       approachCorrect: true
     *     }
     *   },
     *   {
     *     speaker: 'system',
     *     message: 'Yes! That\'s a great first step. What variables do you think you need?',
     *     timestamp: '2026-01-26T10:16:30Z',
     *     metadata: {
     *       responseType: 'socratic-question',
     *       encouragement: true,
     *       guidanceLevel: 'minimal'
     *     }
     *   }
     * ]
     * 
     * CONVERSATION ANALYSIS (extracted during evaluation):
     * - Approach evolution: How thinking changes over time
     * - Misconceptions: Wrong assumptions revealed in chat
     * - Confidence indicators: Hesitation vs certainty in messages
     * - Self-correction: Student catches own mistakes
     * - Hint dependency: How many hints needed
     * - Question quality: Depth of student inquiries
     * 
     * Stored in response.clarificationInteractions
     */
    // (Documented as part of response JSON structure)

    /**
     * Submission timestamps (JSON)
     * 
     * Timeline of student activity.
     * 
     * Structure:
     * {
     *   startedAt: '2026-01-26T10:00:00Z',
     *   firstInteractionAt: '2026-01-26T10:00:45Z',
     *   lastInteractionAt: '2026-01-26T10:25:30Z',
     *   submittedAt: '2026-01-26T10:26:15Z',
     *   timeSpentSeconds: 1575,
     *   pauseDurations: [
     *     { start: '2026-01-26T10:10:00Z', end: '2026-01-26T10:15:00Z', reason: 'away' }
     *   ],
     *   interactionCount: 12
     * }
     * 
     * Used for:
     * - Time-on-task analysis
     * - Engagement patterns
     * - Pacing insights
     * - Academic integrity (unusual patterns)
     * 
     * Stored in response.submissionTimestamps
     */
    // (Documented as part of response JSON structure)

    //  ╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Assessment ID (optional)
     * 
     * Links to Assessment model if part of formal assessment.
     * Null for practice problems.
     */
    assessmentId: {
      type: 'string',
      allowNull: true,
      columnName: 'assessment_id',
    },

    /**
     * Response type
     * 
     * Categorizes the nature of this response.
     * 
     * - traditional: Standard question with fixed answer
     * - thinking-profiling: Conversation-based thinking assessment
     * - hybrid: Contains both traditional answer and clarification dialogue
     */
    responseType: {
      type: 'string',
      isIn: ['traditional', 'thinking-profiling', 'hybrid'],
      defaultsTo: 'traditional',
      columnName: 'response_type',
    },

    /**
     * Submission status
     * 
     * Lifecycle state of this response.
     * 
     * - draft: Student working, not yet submitted
     * - submitted: Student submitted for evaluation
     * - auto-saved: System auto-save (not final submission)
     * - abandoned: Student left without submitting
     */
    submissionStatus: {
      type: 'string',
      isIn: ['draft', 'submitted', 'auto-saved', 'abandoned'],
      defaultsTo: 'draft',
      columnName: 'submission_status',
    },

    /**
     * Device info (JSON)
     * 
     * Context about submission environment.
     * 
     * {
     *   deviceType: 'desktop',
     *   browser: 'Chrome 120',
     *   os: 'Windows 11',
     *   screenResolution: '1920x1080',
     *   inputMethod: 'keyboard' // or 'touch', 'voice'
     * }
     */
    deviceInfo: {
      type: 'json',
      defaultsTo: {},
      columnName: 'device_info',
    },

    /**
     * Client-side metadata (JSON)
     * 
     * Additional data captured by client application.
     * 
     * Examples:
     * - Keystroke dynamics (for research)
     * - Focus/blur events (engagement)
     * - Copy/paste detection
     * - External resource access attempts
     */
    clientMetadata: {
      type: 'json',
      defaultsTo: {},
      columnName: 'client_metadata',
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
    // Validate response structure
    if (!values.response || typeof values.response !== 'object') {
      throw new Error('response must be a valid JSON object');
    }

    // Ensure required response fields exist
    const requiredFields = ['solutionText', 'structuredAnswers', 'submissionTimestamps'];
    const missingFields = requiredFields.filter(field => !(field in values.response));
    
    if (missingFields.length > 0) {
      throw new Error(`response missing required fields: ${missingFields.join(', ')}`);
    }

    // Auto-detect response type if not specified
    if (!values.responseType) {
      const hasClarifications = values.response.clarificationInteractions && 
                                values.response.clarificationInteractions.length > 0;
      const hasStructuredAnswer = values.response.structuredAnswers && 
                                   Object.keys(values.response.structuredAnswers).length > 0;
      
      if (hasClarifications && hasStructuredAnswer) {
        values.responseType = 'hybrid';
      } else if (hasClarifications) {
        values.responseType = 'thinking-profiling';
      } else {
        values.responseType = 'traditional';
      }
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Prevent modification of core fields after submission
    if (this.submissionStatus === 'submitted') {
      const protectedFields = ['problemId', 'userId', 'attemptNumber', 'response'];
      const attemptedChanges = Object.keys(valuesToSet).filter(key => protectedFields.includes(key));
      
      if (attemptedChanges.length > 0) {
        throw new Error(`Cannot modify ${attemptedChanges.join(', ')} after submission`);
      }
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Find all attempts for a student on a problem
   * 
   * @param {string} userId - Student ID
   * @param {string} problemId - Question ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of answer snapshots
   */
  findStudentAttempts: async function(userId, problemId, options = {}) {
    const { status = 'submitted', sort = 'attemptNumber ASC' } = options;

    const criteria = {
      userId,
      problemId,
    };

    if (status) {
      criteria.submissionStatus = status;
    }

    return await AnswerSnapshot.find(criteria).sort(sort);
  },

  /**
   * Get latest attempt for a student on a problem
   * 
   * @param {string} userId - Student ID
   * @param {string} problemId - Question ID
   * @returns {Promise<Object|null>} Latest answer snapshot or null
   */
  getLatestAttempt: async function(userId, problemId) {
    const results = await AnswerSnapshot.find({
      where: { userId, problemId, submissionStatus: 'submitted' },
      sort: 'attemptNumber DESC',
      limit: 1,
    });
    return results[0] || null;
  },

  /**
   * Get next attempt number for a student on a problem
   * 
   * @param {string} userId - Student ID
   * @param {string} problemId - Question ID
   * @returns {Promise<number>} Next attempt number
   */
  getNextAttemptNumber: async function(userId, problemId) {
    const latest = await this.getLatestAttempt(userId, problemId);
    return latest ? latest.attemptNumber + 1 : 1;
  },

  /**
   * Calculate time spent from timestamps
   * 
   * @param {Object} snapshot - Answer snapshot record
   * @returns {number} Time spent in seconds
   */
  getTimeSpent: function(snapshot) {
    if (snapshot.response?.submissionTimestamps?.timeSpentSeconds) {
      return snapshot.response.submissionTimestamps.timeSpentSeconds;
    }

    const timestamps = snapshot.response?.submissionTimestamps;
    if (!timestamps?.startedAt || !timestamps?.submittedAt) {
      return 0;
    }

    const start = new Date(timestamps.startedAt);
    const end = new Date(timestamps.submittedAt);
    const totalSeconds = Math.floor((end - start) / 1000);

    // Subtract pause durations if present
    if (timestamps.pauseDurations && Array.isArray(timestamps.pauseDurations)) {
      const pauseSeconds = timestamps.pauseDurations.reduce((sum, pause) => {
        const pauseStart = new Date(pause.start);
        const pauseEnd = new Date(pause.end);
        return sum + Math.floor((pauseEnd - pauseStart) / 1000);
      }, 0);
      return Math.max(0, totalSeconds - pauseSeconds);
    }

    return totalSeconds;
  },

  /**
   * Get clarification interaction count
   * 
   * @param {Object} snapshot - Answer snapshot record
   * @returns {number} Number of clarification interactions
   */
  getClarificationCount: function(snapshot) {
    return snapshot.response?.clarificationInteractions?.length || 0;
  },

  /**
   * Extract student questions from clarification interactions
   * 
   * @param {Object} snapshot - Answer snapshot record
   * @returns {Array} Array of student messages
   */
  getStudentQuestions: function(snapshot) {
    const interactions = snapshot.response?.clarificationInteractions || [];
    return interactions
      .filter(interaction => interaction.speaker === 'student')
      .map(interaction => interaction.message);
  },

  /**
   * Check if response shows evidence of specific technique
   * 
   * @param {Object} snapshot - Answer snapshot record
   * @param {string} technique - Technique to check for
   * @returns {boolean} True if technique was used
   */
  usesTechnique: function(snapshot, technique) {
    const techniques = snapshot.response?.selectedTechniques || [];
    return techniques.includes(technique);
  },

};

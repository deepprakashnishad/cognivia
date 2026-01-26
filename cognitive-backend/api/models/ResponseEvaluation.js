/**
 * ResponseEvaluation.js
 *
 * Scoring and judgment of student responses.
 * 
 * KEY CONCEPTS:
 * - Contains scores, grades, correctness assessment
 * - Provides justification for evaluation decisions
 * - Supports both traditional and thinking profiling assessments
 * - Links evidence (AnswerSnapshot) to judgment
 * - Can include AI-generated or manual evaluation
 * 
 * CONSTITUTIONAL PRINCIPLE:
 * ResponseEvaluation is JUDGMENT - how good the response was.
 * Does NOT contain raw evidence (that's in AnswerSnapshot).
 * Does NOT contain thinking analysis (that's in ThinkingProfileSnapshot).
 * Does NOT contain longitudinal patterns (that's in CognitiveProfile).
 * 
 * PURPOSE:
 * - Assign scores and grades to responses
 * - Provide justification for evaluation
 * - Support rubric-based assessment
 * - Enable manual review and override
 * - Track evaluation confidence and quality
 * 
 * @description :: Scoring and judgment of student responses
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'response_evaluations',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Answer snapshot ID
     * 
     * Links to AnswerSnapshot model (the evidence being evaluated).
     * One answer can have multiple evaluations (re-grading, rubric updates).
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

    //  ╔═╗╦  ╦╔═╗╦  ╦ ╦╔═╗╔╦╗╦╔═╗╔╗╔  ╔╦╗╦ ╦╔═╗╔═╗
    //  ║╣ ╚╗╔╝╠═╣║  ║ ║╠═╣ ║ ║║ ║║║║   ║ ╚╦╝╠═╝║╣ 
    //  ╚═╝ ╚╝ ╩ ╩╩═╝╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝   ╩  ╩ ╩  ╚═╝

    /**
     * Evaluation type
     * 
     * How this response was evaluated:
     * 
     * - auto-traditional: Automatic grading (MCQ, numeric, etc.)
     * - ai-traditional: AI-assisted grading (short answer, code)
     * - ai-thinking-profiling: AI evaluation of thinking approach
     * - manual: Human educator grading
     * - hybrid: Combination (e.g., auto + manual review)
     */
    evaluationType: {
      type: 'string',
      isIn: ['auto-traditional', 'ai-traditional', 'ai-thinking-profiling', 'manual', 'hybrid'],
      required: true,
      columnName: 'evaluation_type',
    },

    /**
     * Evaluated by (User ID)
     * 
     * For manual/hybrid evaluations: educator user ID
     * For AI evaluations: 'system' or AI model identifier
     */
    evaluatedBy: {
      type: 'string',
      required: true,
      columnName: 'evaluated_by',
    },

    /**
     * Evaluated at
     * 
     * When evaluation was completed.
     */
    evaluatedAt: {
      type: 'ref',
      columnType: 'datetime',
      required: true,
      columnName: 'evaluated_at',
    },

    //  ╔╦╗╦═╗╔═╗╔╦╗╦╔╦╗╦╔═╗╔╗╔╔═╗╦    ╔═╗╔═╗╔═╗╦═╗╦╔╗╔╔═╗
    //   ║ ╠╦╝╠═╣ ║║║ ║ ║║ ║║║║╠═╣║    ╚═╗║  ║ ║╠╦╝║║║║║ ╦
    //   ╩ ╩╚═╩ ╩═╩╝╩ ╩ ╩╚═╝╝╚╝╩ ╩╩═╝  ╚═╝╚═╝╚═╝╩╚═╩╝╚╝╚═╝

    /**
     * Is correct (boolean)
     * 
     * For traditional assessments: Was the answer correct?
     * For thinking profiling: Not applicable (use null)
     * 
     * true: Correct/acceptable answer
     * false: Incorrect answer
     * null: Not applicable or cannot determine
     */
    isCorrect: {
      type: 'boolean',
      allowNull: true,
      columnName: 'is_correct',
    },

    /**
     * Score (number)
     * 
     * Points earned by student.
     * Scale depends on question (see maxScore).
     * 
     * Examples:
     * - MCQ: 1 or 0
     * - Essay: 0-10
     * - Thinking profiling: 0-100 (aggregate of rubric scores)
     */
    score: {
      type: 'number',
      required: true,
      min: 0,
    },

    /**
     * Max score (number)
     * 
     * Maximum points possible for this question.
     * Used to calculate percentage/normalized score.
     */
    maxScore: {
      type: 'number',
      required: true,
      min: 0,
      columnName: 'max_score',
    },

    /**
     * Percentage score (0-1)
     * 
     * Normalized score: score / maxScore
     * Facilitates comparison across different point scales.
     */
    percentageScore: {
      type: 'number',
      min: 0,
      max: 1,
      allowNull: true,
      columnName: 'percentage_score',
    },

    //  ╦═╗╦ ╦╔╗ ╦═╗╦╔═╗  ╔═╗╔═╗╔═╗╦═╗╦╔╗╔╔═╗
    //  ╠╦╝║ ║╠╩╗╠╦╝║║    ╚═╗║  ║ ║╠╦╝║║║║║ ╦
    //  ╩╚═╚═╝╚═╝╩╚═╩╚═╝  ╚═╝╚═╝╚═╝╩╚═╩╝╚╝╚═╝

    /**
     * Rubric scores (JSON)
     * 
     * For thinking profiling: Scores per rubric dimension
     * For traditional: Partial credit breakdown (optional)
     * 
     * Thinking profiling structure:
     * {
     *   clarificationQuality: {
     *     score: 85,
     *     maxScore: 100,
     *     weight: 0.3,
     *     weightedScore: 25.5
     *   },
     *   problemFraming: {
     *     score: 90,
     *     maxScore: 100,
     *     weight: 0.4,
     *     weightedScore: 36.0
     *   },
     *   solutionAlignment: {
     *     score: 80,
     *     maxScore: 100,
     *     weight: 0.3,
     *     weightedScore: 24.0
     *   }
     * }
     * 
     * Traditional (partial credit) structure:
     * {
     *   correctOptionsSelected: { score: 2, maxScore: 3 },
     *   incorrectOptionsPenalty: { score: -1, maxScore: 0 }
     * }
     */
    rubricScores: {
      type: 'json',
      defaultsTo: {},
      columnName: 'rubric_scores',
    },

    //  ╦╦ ╦╔═╗╔╦╗╦╔═╗╦╔═╗╔═╗╔╦╗╦╔═╗╔╗╔
    //  ║║ ║╚═╗ ║ ║╠╣ ║║  ╠═╣ ║ ║║ ║║║║
    //  ╚╝╚═╝╚═╝ ╩ ╩╚  ╩╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝

    /**
     * Justification (text)
     * 
     * Explanation of evaluation decision.
     * 
     * Traditional assessment:
     * - "Correct answer: B. Student selected B."
     * - "Incorrect. Expected 42, student answered 40."
     * - "Partial credit: 2/3 correct options selected."
     * 
     * Thinking profiling:
     * - AI-generated analysis linking to ThinkingProfileSnapshot
     * - References specific observations and evidence
     * - Explains how rubric criteria were applied
     * 
     * Example:
     * "Student demonstrated strong problem framing (90/100) by identifying 
     * 3 out of 4 critical ambiguities and asking systematic clarification 
     * questions. Clarification quality (85/100) was above expected for 
     * first attempt. Solution alignment (80/100) was good but lacked 
     * backward validation of requirements."
     */
    justification: {
      type: 'string',
      columnType: 'text',
      required: true,
    },

    /**
     * Feedback (text)
     * 
     * Constructive feedback for student improvement.
     * 
     * Traditional:
     * - "Review the formula for calculating speed: distance ÷ time"
     * - "Great work! Your solution is correct and well-explained."
     * 
     * Thinking profiling:
     * - "Excellent systematic inquiry! Next time, try summarizing your 
     *    understanding periodically to validate with stakeholders."
     * - "You identified constraints well. Practice validating your 
     *    assumptions explicitly rather than stating them implicitly."
     */
    feedback: {
      type: 'string',
      columnType: 'text',
      allowNull: true,
    },

    /**
     * Strengths identified (JSON array)
     * 
     * Positive aspects of the response.
     * 
     * Traditional:
     * ['correct-answer', 'showed-work', 'clear-explanation']
     * 
     * Thinking profiling:
     * ['systematic-inquiry', 'proactive-clarification', 'tradeoff-awareness']
     */
    strengths: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Areas for improvement (JSON array)
     * 
     * Growth opportunities identified.
     * 
     * Traditional:
     * ['calculation-error', 'missing-units', 'incomplete-explanation']
     * 
     * Thinking profiling:
     * ['clarification-depth', 'assumption-validation', 'synthesis-practice']
     */
    areasForImprovement: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
      columnName: 'areas_for_improvement',
    },

    //  ╔═╗╦  ╦╔═╗╦  ╦ ╦╔═╗╔╦╗╦╔═╗╔╗╔  ╔╦╗╔═╗╔╦╗╔═╗
    //  ║╣ ╚╗╔╝╠═╣║  ║ ║╠═╣ ║ ║║ ║║║║  ║║║║╣  ║ ╠═╣
    //  ╚═╝ ╚╝ ╩ ╩╩═╝╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝  ╩ ╩╚═╝ ╩ ╩ ╩

    /**
     * Confidence score (0-1)
     * 
     * Evaluator's confidence in the assessment accuracy.
     * 
     * Auto-grading: Usually 1.0 (deterministic)
     * AI grading: Varies based on complexity (0.7-0.95)
     * Manual: Educator's self-reported confidence
     * 
     * Low confidence may trigger review or second opinion.
     */
    confidenceScore: {
      type: 'number',
      min: 0,
      max: 1,
      allowNull: true,
      columnName: 'confidence_score',
    },

    /**
     * Evaluation status
     * 
     * Lifecycle state:
     * 
     * - pending: Queued for evaluation
     * - processing: Currently being evaluated
     * - completed: Evaluation finished
     * - requires-review: Flagged for manual review
     * - reviewed: Manual review completed
     * - disputed: Student contested evaluation
     * - final: Cannot be changed (grade published)
     */
    evaluationStatus: {
      type: 'string',
      isIn: ['pending', 'processing', 'completed', 'requires-review', 'reviewed', 'disputed', 'final'],
      defaultsTo: 'pending',
      columnName: 'evaluation_status',
    },

    /**
     * Review notes (text)
     * 
     * Notes from manual review process.
     * Used when AI evaluation is reviewed by educator.
     */
    reviewNotes: {
      type: 'string',
      columnType: 'text',
      allowNull: true,
      columnName: 'review_notes',
    },

    /**
     * Reviewed by (User ID)
     * 
     * Educator who performed manual review.
     * Null if not reviewed.
     */
    reviewedBy: {
      type: 'string',
      allowNull: true,
      columnName: 'reviewed_by',
    },

    /**
     * Reviewed at
     * 
     * When manual review was completed.
     */
    reviewedAt: {
      type: 'ref',
      columnType: 'datetime',
      columnName: 'reviewed_at',
    },

    //  ╦  ╦╔╗╔╦╔═╔═╗╔═╗╔═╗╔═╗
    //  ║  ║║║║╠╩╗╠═╣║ ╦║╣ ╚═╗
    //  ╩═╝╩╝╚╝╩ ╩╩ ╩╚═╝╚═╝╚═╝

    /**
     * Thinking profile snapshot ID (optional)
     * 
     * For thinking profiling evaluations: Links to ThinkingProfileSnapshot
     * Evaluation justification references signals from profile snapshot.
     */
    thinkingProfileSnapshotId: {
      type: 'string',
      allowNull: true,
      columnName: 'thinking_profile_snapshot_id',
    },

    //  ╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Evaluation version
     * 
     * Tracks re-evaluations (rubric updates, appeals, corrections).
     * First evaluation: version 1
     * Re-graded: version 2, etc.
     */
    evaluationVersion: {
      type: 'number',
      min: 1,
      defaultsTo: 1,
      columnName: 'evaluation_version',
    },

    /**
     * Previous evaluation ID
     * 
     * If this is a re-evaluation, links to previous version.
     * Enables tracking evaluation history.
     */
    previousEvaluationId: {
      type: 'string',
      allowNull: true,
      columnName: 'previous_evaluation_id',
    },

    /**
     * Re-evaluation reason
     * 
     * Why was this response re-evaluated?
     * 
     * - 'rubric-update': Rubric criteria changed
     * - 'appeal': Student contested grade
     * - 'correction': Error in original evaluation
     * - 'review-required': Low confidence flagged review
     * - 'quality-check': Random audit
     */
    reevaluationReason: {
      type: 'string',
      allowNull: true,
      columnName: 'reevaluation_reason',
    },

    /**
     * Evaluation metadata (JSON)
     * 
     * Technical details about evaluation process.
     * 
     * {
     *   processingTimeMs: 1234,
     *   aiModel: 'gpt-4-turbo',
     *   tokensUsed: 1847,
     *   temperature: 0.3,
     *   rubricVersion: '2.1',
     *   evaluationAttempts: 1,
     *   errorLog: null
     * }
     */
    evaluationMetadata: {
      type: 'json',
      defaultsTo: {},
      columnName: 'evaluation_metadata',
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
    // Set evaluated timestamp if not provided
    if (!values.evaluatedAt) {
      values.evaluatedAt = new Date();
    }

    // Calculate percentage score
    if (values.maxScore > 0) {
      values.percentageScore = values.score / values.maxScore;
    }

    // Validate score range
    if (values.score > values.maxScore) {
      throw new Error('score cannot exceed maxScore');
    }

    // For traditional evaluations, isCorrect should be set
    if (values.evaluationType.includes('traditional') && values.isCorrect === undefined) {
      values.isCorrect = values.percentageScore >= 1.0;
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Prevent modification after finalization
    if (this.evaluationStatus === 'final') {
      const protectedFields = ['score', 'rubricScores', 'isCorrect', 'justification'];
      const attemptedChanges = Object.keys(valuesToSet).filter(key => protectedFields.includes(key));
      
      if (attemptedChanges.length > 0) {
        throw new Error(`Cannot modify ${attemptedChanges.join(', ')} after evaluation is finalized`);
      }
    }

    // Recalculate percentage score if score or maxScore changes
    if (valuesToSet.score !== undefined || valuesToSet.maxScore !== undefined) {
      const newScore = valuesToSet.score !== undefined ? valuesToSet.score : this.score;
      const newMaxScore = valuesToSet.maxScore !== undefined ? valuesToSet.maxScore : this.maxScore;
      
      if (newMaxScore > 0) {
        valuesToSet.percentageScore = newScore / newMaxScore;
      }
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Find evaluation for answer snapshot
   * 
   * @param {string} answerSnapshotId - Answer snapshot ID
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} Latest evaluation or null
   */
  getByAnswerSnapshot: async function(answerSnapshotId, options = {}) {
    const { version = 'latest' } = options;

    if (version === 'latest') {
      return await ResponseEvaluation.findOne({
        answerSnapshotId
      }).sort('evaluationVersion DESC');
    }

    return await ResponseEvaluation.findOne({
      answerSnapshotId,
      evaluationVersion: version
    });
  },

  /**
   * Find all evaluations for a student
   * 
   * @param {string} userId - Student ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of evaluations
   */
  findByStudent: async function(userId, options = {}) {
    const { status = 'completed', sort = 'evaluatedAt DESC' } = options;

    const criteria = { userId };
    
    if (status) {
      criteria.evaluationStatus = status;
    }

    return await ResponseEvaluation.find(criteria).sort(sort);
  },

  /**
   * Find all evaluations for an assessment
   * 
   * @param {string} assessmentId - Assessment ID
   * @returns {Promise<Array>} Array of evaluations
   */
  findByAssessment: async function(assessmentId) {
    return await ResponseEvaluation.find({
      assessmentId,
      evaluationStatus: { '!=': 'pending' }
    }).sort('userId ASC');
  },

  /**
   * Get rubric score for a dimension
   * 
   * @param {Object} evaluation - ResponseEvaluation record
   * @param {string} dimension - Rubric dimension name
   * @returns {number|null} Score or null if not found
   */
  getRubricScore: function(evaluation, dimension) {
    return evaluation.rubricScores?.[dimension]?.score || null;
  },

  /**
   * Calculate total weighted rubric score
   * 
   * @param {Object} evaluation - ResponseEvaluation record
   * @returns {number} Total weighted score
   */
  getTotalRubricScore: function(evaluation) {
    if (!evaluation.rubricScores) return 0;

    return Object.values(evaluation.rubricScores).reduce((sum, rubric) => {
      return sum + (rubric.weightedScore || 0);
    }, 0);
  },

  /**
   * Get evaluation history for an answer
   * 
   * @param {string} answerSnapshotId - Answer snapshot ID
   * @returns {Promise<Array>} Array of evaluations sorted by version
   */
  getEvaluationHistory: async function(answerSnapshotId) {
    return await ResponseEvaluation.find({
      answerSnapshotId
    }).sort('evaluationVersion ASC');
  },

  /**
   * Check if evaluation requires review
   * 
   * @param {Object} evaluation - ResponseEvaluation record
   * @returns {boolean} True if should be reviewed
   */
  requiresReview: function(evaluation) {
    // Low confidence
    if (evaluation.confidenceScore && evaluation.confidenceScore < 0.7) {
      return true;
    }

    // Already flagged
    if (evaluation.evaluationStatus === 'requires-review') {
      return true;
    }

    // Disputed
    if (evaluation.evaluationStatus === 'disputed') {
      return true;
    }

    return false;
  },

  /**
   * Get percentage as grade letter
   * 
   * @param {Object} evaluation - ResponseEvaluation record
   * @returns {string} Grade letter (A, B, C, D, F)
   */
  getGradeLetter: function(evaluation) {
    const percentage = evaluation.percentageScore;
    
    if (percentage >= 0.9) return 'A';
    if (percentage >= 0.8) return 'B';
    if (percentage >= 0.7) return 'C';
    if (percentage >= 0.6) return 'D';
    return 'F';
  },

  /**
   * Calculate average score for student across problems
   * 
   * @param {string} userId - Student ID
   * @param {Object} options - Query options
   * @returns {Promise<number>} Average percentage score
   */
  getAverageScore: async function(userId, options = {}) {
    const { assessmentId } = options;

    const criteria = {
      userId,
      evaluationStatus: 'completed'
    };

    if (assessmentId) {
      criteria.assessmentId = assessmentId;
    }

    const evaluations = await ResponseEvaluation.find(criteria);
    
    if (evaluations.length === 0) return 0;

    const sum = evaluations.reduce((acc, evaluation) => {
      return acc + (evaluation.percentageScore || 0);
    }, 0);

    return Math.round((sum / evaluations.length) * 1000) / 1000; // 3 decimal places
  },

  /**
   * Flag evaluation for review
   * 
   * @param {string} evaluationId - Evaluation ID
   * @param {string} reason - Reason for review
   * @returns {Promise<Object>} Updated evaluation
   */
  flagForReview: async function(evaluationId, reason) {
    return await ResponseEvaluation.updateOne({ id: evaluationId }).set({
      evaluationStatus: 'requires-review',
      reviewNotes: reason
    });
  },

};

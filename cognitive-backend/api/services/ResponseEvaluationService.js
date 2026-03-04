/**
 * ResponseEvaluationService.js
 *
 * Evaluates student responses for correctness and quality (knowledge/skills assessment).
 * 
 * KEY PRINCIPLES:
 * - Separate from thinking profile (ThinkingProfileAnalysisService)
 * - Knowledge/skill assessment only (30% weight in overall)
 * - Objective questions: auto-grade
 * - Subjective questions: AI-grade using assessment intent
 * - Language-agnostic (meaning > grammar)
 * 
 * PURPOSE:
 * - Assess WHAT student knows (not HOW they think)
 * - Create ResponseEvaluation with scores and feedback
 * - Support both objective and subjective evaluation
 * - Provide constructive feedback for improvement
 * 
 * WEIGHTING:
 * - Overall assessment: ResponseEvaluation (30%) + ThinkingProfile (70%)
 * - Within ResponseEvaluation: Content + Communication (per question intent)
 * 
 * @description :: Service for response evaluation (knowledge/skill assessment)
 */

module.exports = {

  /**
   * Evaluate student response and create response evaluation
   * 
   * @param {Object} params
   * @param {string} params.answerSnapshotId - Answer snapshot ID
   * @returns {Promise<Object>} Created ResponseEvaluation
   */
  evaluateResponse: async function(params) {
    const { answerSnapshotId } = params;

    try {
      // 1. Gather context
      const context = await this._gatherEvaluationContext(answerSnapshotId);
      
      // 2. Determine evaluation method
      const evaluationMethod = this._determineEvaluationMethod(context.question);
      
      // 3. Perform evaluation
      let evaluation;
      if (evaluationMethod === 'objective') {
        evaluation = await this._evaluateObjective(context);
      } else {
        evaluation = await this._evaluateSubjective(context);
      }
      
      // 4. Create response evaluation record
      const responseEvaluation = await this._createResponseEvaluation({
        context,
        evaluation,
        evaluationMethod
      });
      
      return responseEvaluation;
      
    } catch (error) {
      sails.log.error('ResponseEvaluationService.evaluateResponse error:', error);
      throw error;
    }
  },

  /**
   * Batch evaluate multiple answer snapshots
   * 
   * @param {Array<string>} answerSnapshotIds - Array of answer snapshot IDs
   * @returns {Promise<Array<Object>>} Array of created ResponseEvaluations
   */
  evaluateBatch: async function(answerSnapshotIds) {
    const results = [];
    
    for (const answerSnapshotId of answerSnapshotIds) {
      try {
        const evaluation = await this.evaluateResponse({ answerSnapshotId });
        results.push({ success: true, answerSnapshotId, evaluation });
      } catch (error) {
        sails.log.error(`Failed to evaluate ${answerSnapshotId}:`, error);
        results.push({ success: false, answerSnapshotId, error: error.message });
      }
    }
    
    return results;
  },

  // ========================================================================
  // PRIVATE METHODS
  // ========================================================================

  /**
   * Gather all context needed for evaluation
   * 
   * @private
   */
  _gatherEvaluationContext: async function(answerSnapshotId) {
    // Fetch answer snapshot
    const answerSnapshot = await AnswerSnapshot.findOne({ id: answerSnapshotId });
    if (!answerSnapshot) {
      throw new Error(`AnswerSnapshot not found: ${answerSnapshotId}`);
    }

    // Fetch question
    const question = await Question.findOne({ id: answerSnapshot.problemId });
    if (!question) {
      throw new Error(`Question not found: ${answerSnapshot.problemId}`);
    }

    // Fetch assessment (if exists)
    let assessment = null;
    if (answerSnapshot.assessmentId) {
      assessment = await Assessment.findOne({ id: answerSnapshot.assessmentId });
    }

    return {
      answerSnapshot,
      question,
      assessment
    };
  },

  /**
   * Determine evaluation method (objective vs subjective)
   * 
   * @private
   */
  _determineEvaluationMethod: function(question) {
    const objectiveTypes = [
      'multiple-choice',
      'multiple-select',
      'true-false',
      'matching',
      'ordering',
      'fill-blank'
    ];
    
    // Check if question type is objective and auto-gradable
    if (objectiveTypes.includes(question.type) && question.autoGradable !== false) {
      return 'objective';
    }
    
    // Numeric questions can be objective if tolerance is defined
    if (question.type === 'numeric' && question.correctAnswer?.tolerance !== undefined) {
      return 'objective';
    }
    
    return 'subjective';
  },

  /**
   * Evaluate objective question (auto-grade)
   * 
   * @private
   */
  _evaluateObjective: async function(context) {
    const { answerSnapshot, question } = context;
    const studentAnswer = answerSnapshot.response.structuredAnswers;
    const correctAnswer = question.correctAnswer;
    
    let isCorrect = false;
    let score = 0;
    const maxScore = question.points || 1;
    let justification = '';
    let feedback = '';
    
    switch (question.type) {
      case 'multiple-choice':
        isCorrect = studentAnswer?.selectedId === correctAnswer?.selectedId;
        score = isCorrect ? maxScore : 0;
        justification = isCorrect
          ? `Correct. Selected option: ${studentAnswer?.selectedId}`
          : `Incorrect. Selected: ${studentAnswer?.selectedId}, Expected: ${correctAnswer?.selectedId}`;
        feedback = isCorrect
          ? 'Great job! Your answer is correct.'
          : `The correct answer is ${correctAnswer?.selectedId}. ${question.explanation || ''}`;
        break;
        
      case 'multiple-select':
        const studentIds = new Set(studentAnswer?.selectedIds || []);
        const correctIds = new Set(correctAnswer?.selectedIds || []);
        
        if (question.partialCreditAllowed) {
          // Calculate partial credit
          const correctlySelected = [...studentIds].filter(id => correctIds.has(id)).length;
          const incorrectlySelected = [...studentIds].filter(id => !correctIds.has(id)).length;
          const missedCorrect = [...correctIds].filter(id => !studentIds.has(id)).length;
          
          score = Math.max(0, (correctlySelected - incorrectlySelected) / correctIds.size * maxScore);
          isCorrect = score >= maxScore * 0.7; // 70% threshold
          
          justification = `Partial credit: ${correctlySelected}/${correctIds.size} correct, ${incorrectlySelected} incorrect`;
        } else {
          // All or nothing
          isCorrect = studentIds.size === correctIds.size && 
                     [...studentIds].every(id => correctIds.has(id));
          score = isCorrect ? maxScore : 0;
          justification = isCorrect ? 'All correct options selected' : 'Not all correct options selected';
        }
        
        feedback = isCorrect
          ? 'Excellent! You selected all correct options.'
          : `Review your selections. Correct options: ${[...correctIds].join(', ')}`;
        break;
        
      case 'true-false':
        isCorrect = studentAnswer?.value === correctAnswer?.value;
        score = isCorrect ? maxScore : 0;
        justification = isCorrect
          ? `Correct. Answer: ${correctAnswer?.value}`
          : `Incorrect. Selected: ${studentAnswer?.value}, Expected: ${correctAnswer?.value}`;
        feedback = isCorrect
          ? 'Correct!'
          : `The correct answer is ${correctAnswer?.value}. ${question.explanation || ''}`;
        break;
        
      case 'numeric':
        const studentValue = parseFloat(studentAnswer?.value);
        const correctValue = parseFloat(correctAnswer?.value);
        const tolerance = correctAnswer?.tolerance || 0;
        
        isCorrect = Math.abs(studentValue - correctValue) <= tolerance;
        score = isCorrect ? maxScore : 0;
        justification = isCorrect
          ? `Correct. Answer: ${studentValue} (within tolerance of ${correctValue})`
          : `Incorrect. Answer: ${studentValue}, Expected: ${correctValue} ± ${tolerance}`;
        feedback = isCorrect
          ? 'Correct answer!'
          : `The correct answer is ${correctValue}${correctAnswer?.unit ? ' ' + correctAnswer.unit : ''}`;
        break;
        
      case 'fill-blank':
        const studentBlanks = studentAnswer?.blanks || [];
        const correctBlanks = correctAnswer?.blanks || [];
        
        let correctCount = 0;
        for (let i = 0; i < correctBlanks.length; i++) {
          const studentVal = (studentBlanks[i] || '').toLowerCase().trim();
          const correctVal = (correctBlanks[i] || '').toLowerCase().trim();
          
          if (studentVal === correctVal) {
            correctCount++;
          }
        }
        
        if (question.partialCreditAllowed) {
          score = (correctCount / correctBlanks.length) * maxScore;
          isCorrect = score >= maxScore * 0.7;
          justification = `${correctCount}/${correctBlanks.length} blanks correct`;
        } else {
          isCorrect = correctCount === correctBlanks.length;
          score = isCorrect ? maxScore : 0;
          justification = isCorrect ? 'All blanks correct' : 'Not all blanks correct';
        }
        
        feedback = isCorrect
          ? 'Perfect! All blanks filled correctly.'
          : `Some blanks need correction. Expected: ${correctBlanks.join(', ')}`;
        break;
        
      case 'matching':
      case 'ordering':
        // Complex matching logic - simplified for now
        isCorrect = JSON.stringify(studentAnswer) === JSON.stringify(correctAnswer);
        score = isCorrect ? maxScore : 0;
        justification = isCorrect ? 'Correct matching/ordering' : 'Incorrect matching/ordering';
        feedback = isCorrect ? 'Well done!' : 'Review the correct matches/order.';
        break;
        
      default:
        throw new Error(`Unsupported objective question type: ${question.type}`);
    }
    
    return {
      isCorrect,
      score,
      maxScore,
      percentageScore: maxScore > 0 ? score / maxScore : 0,
      justification,
      feedback,
      rubricScores: {},
      contentEvaluation: null,
      communicationEvaluation: null
    };
  },

  /**
   * Evaluate subjective question (AI-grade)
   *
   * @private
   */
  _evaluateSubjective: async function(context) {
    const { answerSnapshot, question } = context;

    // ── 1. Resolve prompt version (uses template cache, no extra I/O) ────────
    const PROMPT_TEMPLATE_NAME = 'response_evaluation_subjective';
    const promptVersion = await aiService.getPromptVersion(PROMPT_TEMPLATE_NAME);

    // ── 2. Build the prompt ──────────────────────────────────────────────────
    const assessmentIntent = question.assessmentIntent || this._getDefaultAssessmentIntent(question);
    const promptVariables  = this._buildSubjectiveEvaluationVariables({
      answerSnapshot,
      question,
      assessmentIntent,
    });

    const startTime = Date.now();
    const prompt    = await aiService.buildPrompt(PROMPT_TEMPLATE_NAME, promptVariables);

    // ── 3. Call the LLM ──────────────────────────────────────────────────────
    const modelName  = sails.config.custom.aiModel || 'gpt-4';
    const aiResponse = await aiService.callAI(prompt, {
      model: modelName,
      temperature: 0.3,
      maxTokens: 2000,
      responseFormat: { type: 'json_object' },
    });
    sails.log.verbose('AI response for subjective evaluation:', aiResponse);

    const processingTime = Date.now() - startTime;

    // ── 4. Parse the response ────────────────────────────────────────────────
    // aiProvider returns the parsed object directly when responseFormat is
    // json_object, but may also return { content: string|object } from some
    // providers, or a raw string from others.
    let parsedResponse  = null;
    let parsingError    = null;

    try {
      if (typeof aiResponse === 'string') {
        parsedResponse = JSON.parse(aiResponse);
      } else if (
        aiResponse !== null &&
        typeof aiResponse === 'object' &&
        aiResponse.content !== undefined
      ) {
        parsedResponse = typeof aiResponse.content === 'string'
          ? JSON.parse(aiResponse.content)
          : aiResponse.content;
      } else {
        parsedResponse = aiResponse;
      }

      if (!parsedResponse || typeof parsedResponse !== 'object') {
        throw new Error('AI returned empty or non-object response');
      }
    } catch (parseErr) {
      parsingError = parseErr.message || String(parseErr);
      sails.log.error('ResponseEvaluationService: failed to parse AI response:', parseErr);
    }

    // ── 5. Fire-and-forget audit log ─────────────────────────────────────────
    // Intentionally NOT awaited — logging must never block or crash evaluation.
    AiEvaluationLogService.log({
      attemptId:           answerSnapshot.id,
      studentId:           answerSnapshot.userId,
      questionId:          question.id,
      difficultyScore:     question.difficultyLevel ?? null,
      resolvedConstraints: question.resolvedConstraints ?? null,
      promptVersion,
      modelName,
      inputPayload: {
        question: {
          id:               question.id,
          type:             question.type,
          problemStatement: question.problemStatement || question.description,
          correctAnswer:    question.correctAnswer,
          points:           question.points,
          difficultyLevel:  question.difficultyLevel,
          assessmentIntent: question.assessmentIntent || null,
        },
        studentAnswer: answerSnapshot.response?.structuredAnswers,
      },
      aiRawResponse:    aiResponse,
      parsedEvaluation: parsedResponse,
      parsingError,
    });

    // ── 6. Fail fast if parsing failed (AFTER the log has been fired) ────────
    if (parsingError) {
      throw new Error(`AI returned invalid JSON response: ${parsingError}`);
    }

    // ── 7. Build and return the evaluation result ────────────────────────────
    const maxScore    = question.points || 10;
    const actualPoints = parsedResponse.actualPoints || (parsedResponse.finalScore / 100 * maxScore);

    return {
      isCorrect:        parsedResponse.isCorrect,
      score:            actualPoints,
      maxScore,
      percentageScore:  maxScore > 0 ? actualPoints / maxScore : 0,
      justification:    parsedResponse.overallJustification,
      feedback:         parsedResponse.feedback,
      rubricScores: {
        content:        parsedResponse.contentEvaluation,
        communication:  parsedResponse.communicationEvaluation,
      },
      contentEvaluation:       parsedResponse.contentEvaluation,
      communicationEvaluation: parsedResponse.communicationEvaluation,
      strengths:               parsedResponse.strengths,
      areasForImprovement:     parsedResponse.areasForImprovement,
      aiMetadata: {
        processingTimeMs: processingTime,
        tokensUsed:       aiResponse?.usage?.total_tokens || 0,
        model:            aiResponse?.model || modelName,
        promptVersion,
      },
    };
  },

  /**
   * Build prompt variables for subjective evaluation
   * 
   * @private
   */
  _buildSubjectiveEvaluationVariables: function(params) {
    const { answerSnapshot, question, assessmentIntent } = params;
    
    // Get default config
    const config = sails.config.custom.responseEvaluation;
    
    // Get weightage
    const contentWeight = assessmentIntent.evaluationWeightage?.content || 50;
    const communicationWeight = assessmentIntent.evaluationWeightage?.communication || 50;
    
    // Get communication criteria weights
    const commCriteria = assessmentIntent.communicationCriteria || config.communicationCriteria;
    
    // Get language flexibility
    const langFlex = assessmentIntent.languageFlexibility || config.languageFlexibility;
    
    // Format required points
    const requiredPoints = assessmentIntent.contentCriteria?.requiredPoints || [];
    const optionalPoints = assessmentIntent.contentCriteria?.optionalPoints || [];
    const misconceptions = assessmentIntent.contentCriteria?.commonMisconceptions || [];
    
    // Format student response
    const studentResponse = typeof answerSnapshot.response?.structuredAnswers === 'string'
      ? answerSnapshot.response.structuredAnswers
      : JSON.stringify(answerSnapshot.response?.structuredAnswers, null, 2);
    
    // Format correct answer
    const correctAnswer = typeof question.correctAnswer === 'string'
      ? question.correctAnswer
      : JSON.stringify(question.correctAnswer, null, 2);
    
    // Format conversation
    const conversationHistory = answerSnapshot.response?.clarificationInteractions &&
                                answerSnapshot.response.clarificationInteractions.length > 0
      ? JSON.stringify(answerSnapshot.response.clarificationInteractions, null, 2)
      : 'No conversation';
    
    // Format question options
    const questionOptions = question.answerOptions && question.answerOptions.length > 0
      ? `**Options:**\n${JSON.stringify(question.answerOptions, null, 2)}`
      : '';
    
    return {
      questionType: question.type,
      questionDescription: question.problemStatement || question.description,
      questionOptions,
      correctAnswer,
      studentResponse,
      conversationHistory,
      primarySkill: assessmentIntent.primarySkill || 'general_understanding',
      contentWeight,
      communicationWeight,
      requiredPointsJSON: JSON.stringify(requiredPoints, null, 2),
      optionalPointsJSON: JSON.stringify(optionalPoints, null, 2),
      misconceptionsJSON: JSON.stringify(misconceptions, null, 2),
      clarityWeight: commCriteria.clarity || 30,
      structureWeight: commCriteria.structure || 30,
      coherenceWeight: commCriteria.coherence || 30,
      concisenessWeight: commCriteria.conciseness || 10,
      allowMultipleLanguages: langFlex.allowMultipleLanguages !== false,
      penalizeGrammar: langFlex.penalizeGrammar === true,
      maxScore: question.points || 10
    };
  },

  /**
   * Get default assessment intent based on question type
   * 
   * @private
   */
  _getDefaultAssessmentIntent: function(question) {
    const config = sails.config.custom.responseEvaluation;
    const defaultWeightage = config.defaultWeightage[question.type] || { content: 50, communication: 50 };
    
    return {
      primarySkill: 'general_understanding',
      secondarySkills: [],
      evaluationWeightage: defaultWeightage,
      contentCriteria: {
        requiredPoints: [],
        optionalPoints: [],
        commonMisconceptions: []
      },
      communicationCriteria: config.communicationCriteria,
      languageFlexibility: config.languageFlexibility
    };
  },

  /**
   * Create response evaluation record
   * 
   * @private
   */
  _createResponseEvaluation: async function(params) {
    const { context, evaluation, evaluationMethod } = params;
    const { answerSnapshot, question, assessment } = context;
    
    // Determine evaluation type
    let evaluationType;
    if (evaluationMethod === 'objective') {
      evaluationType = 'auto-traditional';
    } else {
      evaluationType = 'ai-traditional';
    }
    
    // Build evaluation data
    const evaluationData = {
      answerSnapshotId: answerSnapshot.id,
      userId: answerSnapshot.userId,
      problemId: question.id,
      assessmentId: answerSnapshot.assessmentId || null,
      
      evaluationType,
      evaluatedBy: evaluationMethod === 'objective' ? 'system' : 'ai-evaluator',
      evaluatedAt: new Date().toISOString(),
      
      isCorrect: evaluation.isCorrect,
      score: evaluation.score,
      maxScore: evaluation.maxScore,
      percentageScore: evaluation.percentageScore,
      
      rubricScores: evaluation.rubricScores || {},
      
      justification: evaluation.justification,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths || null,
      areasForImprovement: evaluation.areasForImprovement || null,
      
      // Additional details for subjective evaluations
      detailedBreakdown: evaluationMethod === 'subjective' ? {
        contentEvaluation: evaluation.contentEvaluation,
        communicationEvaluation: evaluation.communicationEvaluation,
        strengths: evaluation.strengths || null,
        areasForImprovement: evaluation.areasForImprovement || null
      } : null,
      
      // Metadata
      evaluationMetadata: evaluation.aiMetadata || {
        method: evaluationMethod,
        timestamp: new Date().toISOString()
      },
      
      confidenceScore: evaluationMethod === 'objective' ? 1.0 : 0.85,
      requiresReview: false,
      reviewStatus: 'completed'
    };
    
    // Create evaluation
    const responseEvaluation = await ResponseEvaluation.create(evaluationData).fetch();
    
    sails.log.info(`Created ResponseEvaluation: ${responseEvaluation.id} for answer: ${answerSnapshot.id}`);
    
    return responseEvaluation;
  },

  /**
   * Get evaluation summary for student
   * 
   * @param {string} studentId - Student ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Summary of student's evaluations
   */
  getStudentEvaluationSummary: async function(studentId, options = {}) {
    const { limit = 20, assessmentId = null } = options;
    
    // Build query criteria
    const criteria = {
      userId: studentId,
      reviewStatus: 'completed'
    };
    
    if (assessmentId) {
      criteria.assessmentId = assessmentId;
    }
    
    // Fetch evaluations
    const evaluations = await ResponseEvaluation.find(criteria)
      .sort('evaluatedAt DESC')
      .limit(limit);
    
    if (evaluations.length === 0) {
      return {
        studentId,
        totalEvaluations: 0,
        message: 'No evaluation data available'
      };
    }
    
    // Calculate statistics
    const totalScore = evaluations.reduce((sum, e) => sum + e.score, 0);
    const totalMaxScore = evaluations.reduce((sum, e) => sum + e.maxScore, 0);
    const correctCount = evaluations.filter(e => e.isCorrect).length;
    
    const averagePercentage = totalMaxScore > 0 
      ? Math.round((totalScore / totalMaxScore) * 100)
      : 0;
    
    const accuracyRate = evaluations.length > 0
      ? Math.round((correctCount / evaluations.length) * 100)
      : 0;
    
    return {
      studentId,
      totalEvaluations: evaluations.length,
      totalScore,
      totalMaxScore,
      averagePercentage,
      correctCount,
      incorrectCount: evaluations.length - correctCount,
      accuracyRate,
      recentEvaluations: evaluations.slice(0, 5).map(e => ({
        id: e.id,
        date: e.evaluatedAt,
        score: e.score,
        maxScore: e.maxScore,
        percentage: Math.round(e.percentageScore * 100),
        isCorrect: e.isCorrect
      }))
    };
  }

};

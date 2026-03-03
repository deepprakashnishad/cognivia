/**
 * ProblemGenerationService.js
 * 
 * Service for generating assessment problems using AI
 * 
 * FEATURES:
 * - Supports both traditional and thinking-profiling assessments
 * - Uses difficulty scale (1-60) with automatic grade derivation
 * - Context-based generation (student, topic, cohort, assessment)
 * - Integrates with scenario archetypes for thinking profiling
 * - Template-based prompts with validation
 * - Automatic question enrichment and validation
 * 
 * USAGE:
 * const problem = await ProblemGenerationService.generateProblem({
 *   topics: ['closures', 'async/await'],
 *   domain: 'JavaScript',
 *   difficultyLevel: 25,
 *   questionType: 'code-completion',
 *   assessmentType: 'traditional',
 *   createdBy: userId
 * });
 */

const Question = require('../models/Question');
const GradingUtil = require('../utils/grading');

module.exports = {

  // ========================================================================
  // MAIN GENERATION METHOD
  // ========================================================================

  /**
   * Generate a problem using AI
   * 
   * @param {Object} params - Generation parameters
   * @param {Array<String>} params.topics - Topics/concepts to assess (REQUIRED)
   * @param {String} params.domain - Subject domain (REQUIRED)
   * @param {Number} params.difficultyLevel - Difficulty level 1-60 (REQUIRED)
   * @param {String} params.questionType - Type of question (REQUIRED)
   * @param {String} params.assessmentType - 'traditional' or 'thinking-profiling' (REQUIRED)
   * @param {String} params.createdBy - User ID creating the question (REQUIRED)
   * @param {String} params.scenarioArchetypeId - Scenario archetype ID (REQUIRED if thinking-profiling)
   * @param {Object} params.studentContext - Optional student context
   * @param {Object} params.topicContext - Optional topic context
   * @param {Object} params.cohortContext - Optional cohort context
   * @param {Object} params.assessmentContext - Optional assessment context
   * @param {String} params.language - Language code (default: 'en')
   * @param {Number} params.temperature - AI temperature (default: 0.7)
   * @param {Boolean} params.autoSave - Auto-save to database (default: true)
   * @param {String} params.provider - AI provider (default: 'openai')
   * @param {String} params.model - AI model (default: 'gpt-4')
   * 
   * @returns {Promise<Object>} - Generated problem object
   * 
   * @example
   * // Traditional question
   * const mcq = await ProblemGenerationService.generateProblem({
   *   topics: ['binary search', 'algorithms'],
   *   domain: 'Computer Science',
   *   difficultyLevel: 30,
   *   questionType: 'multiple-choice',
   *   assessmentType: 'traditional',
   *   createdBy: 'user123',
   *   studentContext: { weakAreas: ['recursion'] }
   * });
   * 
   * @example
   * // Thinking profiling scenario
   * const scenario = await ProblemGenerationService.generateProblem({
   *   topics: ['API design', 'system constraints'],
   *   domain: 'Software Engineering',
   *   difficultyLevel: 45,
   *   questionType: 'scenario-analysis',
   *   assessmentType: 'thinking-profiling',
   *   scenarioArchetypeId: 'AMBIGUOUS_REQUIREMENTS',
   *   createdBy: 'teacher456'
   * });
   */
  generateProblem: async function(params) {
    try {
      console.log('Starting problem generation with params:', params);
      // Step 1: Validate input parameters
      this._validateParams(params);

      // Step 2: Derive grade and proficiency from difficulty level
      const { gradeCode, stage, proficiencyLabel, age } = GradingUtil.getGradeAndProficiency(params.difficultyLevel);

      // Step 3: Load scenario archetype if thinking-profiling
      let scenarioArchetype = params.scenarioArchetype || null;
      if (scenarioArchetype===null && (params.assessmentType === 'thinking-profiling' || params.assessmentType === 'hybrid')) {
        scenarioArchetype = this._loadScenarioArchetype(params.scenarioArchetypeId, params.difficultyLevel);
      }

      // Step 4: Build AI prompt
      const prompt = await this._buildPrompt({
        ...params,
        derivedGrade: gradeCode,
        derivedProficiency: proficiencyLabel,
        stage,
        scenarioArchetype
      });

      // Step 5: Call AI
      const aiResponse = await this._callAI(prompt, params);

      // Step 6: Validate AI output
      const validatedProblem = this._validateAIOutput(aiResponse, params);

      // Step 7: Enrich problem with metadata
      const enrichedProblem = this._enrichProblem(validatedProblem, {
        ...params,
        derivedGrade: gradeCode,
        derivedProficiency: proficiencyLabel,
        stage,
        age,
        scenarioArchetype: scenarioArchetype
      });

      console.log('Enriched problem ready for saving:', enrichedProblem);

      // Step 8: Auto-save to database if requested
      if (params.autoSave !== false) {
        const savedQuestion = await this._saveProblem(enrichedProblem);
        return savedQuestion;
      }

      return enrichedProblem;

    } catch (error) {
      sails.log.error('Error generating problem:', error);
      throw new Error(`Failed to generate problem: ${error.message}`);
    }
  },

  // ========================================================================
  // VALIDATION METHODS
  // ========================================================================

  /**
   * Validate input parameters
   * @private
   */
  _validateParams: function(params) {
    const errors = [];

    // Required fields
    if (!params.topics || !Array.isArray(params.topics) || params.topics.length === 0) {
      errors.push('topics must be a non-empty array');
    }

    if (!params.domain || typeof params.domain !== 'string') {
      errors.push('domain must be a non-empty string');
    }

    if (typeof params.difficultyLevel !== 'number' || params.difficultyLevel < 1 || params.difficultyLevel > 60) {
      errors.push('difficultyLevel must be a number between 1 and 60');
    }

    if (!params.questionType || typeof params.questionType !== 'string') {
      errors.push('questionType is required');
    }

    const validQuestionTypes = Question?.attributes?.type?.isIn || Question?.attributes?.type?.validations?.isIn || [];
    if (!validQuestionTypes.includes(params.questionType)) {
      errors.push(`questionType must be one of: ${validQuestionTypes.join(', ')}`);
    }

    const assessmentTypeEnum = Assessment?.attributes?.assessmentType?.isIn || Assessment?.attributes?.assessmentType?.validations?.isIn || [];
    if (!params.assessmentType || !assessmentTypeEnum.includes(params.assessmentType)) {
      errors.push(`assessmentType must be in Assessment.type enum: ${assessmentTypeEnum.join(', ')}`);
    }

    if (!params.createdBy || typeof params.createdBy !== 'string') {
      errors.push('createdBy is required');
    }

    // Conditional: scenarioArchetypeId required for thinking-profiling
    if (params.assessmentType === 'thinking-profiling' && !params.scenarioArchetypeId) {
      errors.push('scenarioArchetypeId is required for thinking-profiling assessments');
    }

    if (errors.length > 0) {
      throw new Error(`Parameter validation failed:\n${errors.join('\n')}`);
    }
  },

  /**
   * Validate AI output structure
   * @private
   */
  _validateAIOutput: function(aiResponse, params) {
    if (!aiResponse || typeof aiResponse !== 'object') {
      throw new Error('AI response is not a valid object');
    }

    // Required fields for all question types
    if (!aiResponse.problemStatement || typeof aiResponse.problemStatement !== 'string') {
      throw new Error('AI response missing valid problemStatement');
    }

    // Type-specific validation
    if (params.questionType === 'multiple-choice') {
      if (!Array.isArray(aiResponse.options) || aiResponse.options.length < 2) {
        throw new Error('Multiple-choice questions must have at least 2 options');
      }

      const correctCount = aiResponse.options.filter(opt => opt.isCorrect).length;
      if (correctCount !== 1) {
        throw new Error('Multiple-choice questions must have exactly one correct answer');
      }
    }

    // Thinking profiling specific validation
    if (params.assessmentType === 'thinking-profiling') {
      if (!aiResponse.scenarioArchetypeId) {
        throw new Error('Thinking profiling questions must include scenarioArchetypeId');
      }

      if (!aiResponse.evaluationGuidance || typeof aiResponse.evaluationGuidance !== 'object') {
        throw new Error('Thinking profiling questions must include evaluationGuidance');
      }
    }

    return aiResponse;
  },

  // ========================================================================
  // GRADE DERIVATION
  // ========================================================================

  /**
   * Derive grade and proficiency from difficulty level using grading utility
   * @private
   */
  _deriveGradeAndProficiency: function(difficultyLevel) {
    // Use the grading utility
    
    const gradeInfo = GradingUtil.getGradeAndProficiency(difficultyLevel);
    
    return gradeInfo;
  },

  // ========================================================================
  // SCENARIO ARCHETYPE
  // ========================================================================

  /**
   * Load scenario archetype configuration
   * @private
   */
  _loadScenarioArchetype: function(archetypeId, difficultyLevel) {
    const ScenarioArchetypes = require('../../config/scenario_archetypes');
    
    const archetype = archetypeId
          ? ScenarioArchetypes.resolveScenarioBias(archetypeId, difficultyLevel)
          : ScenarioArchetypes.resolveScenarioBias(difficultyLevel);
    
    if (!archetype) {
      throw new Error(`Scenario archetype not found: ${archetypeId}`);
    }

    return archetype;
  },

  // ========================================================================
  // PROMPT BUILDING
  // ========================================================================

  /**
   * Build AI prompt using appropriate template
   * @private
   */
  _buildPrompt: async function(params) {
    const templateName = params.assessmentType === 'traditional' || params.assessmentType === 'hybrid' 
      ? 'problem_generation_traditional'
      : 'problem_generation_thinking_profiling';

    // Prepare variables for template
    const questionTypeDescriptions = {
      'multiple-choice': '4 options, one correct, plausible distractors',
      'multiple-select': '4–6 options, multiple correct, clear selection criteria',
      'true-false': 'Single statement with definitive truth value',
      'short-answer': 'Brief text response, concrete answer criteria',
      'essay': 'Extended response with structured rubric expectations',
      'numeric': 'Numeric answer with tolerance/units when needed',
      'fill-blank': 'One or more blanks with unambiguous expected terms',
      'matching': 'Two lists with clear pairing rules',
      'ordering': 'Items arranged in correct sequence',
      'code': 'Write/edit code with expected behavior/output',
      'scenario': 'Multi-part context-driven problem with applied reasoning',
      'code-completion': 'Partial code with required completion',
      'code-correction': 'Buggy code with required fix',
      'code-review': 'Identify issues or improvements in code',
      'system-design': 'Architecture/design problem with evaluation criteria',
      'scenario-analysis': 'Real-world scenario requiring analysis',
      'debugging': 'Find and fix the bug, explain reasoning',
      'refactoring': 'Improve code quality without changing behavior',
      'interactive': 'Multi-step problem with exploration'
    };

    const variables = {
      topics: params.topics,
      domain: params.domain,
      gradeCode: params.derivedGrade || params.gradeCode,
      stage: params.stage || params.derivedStage,
      proficiencyLabel: params.derivedProficiency || params.proficiencyLabel,
      questionType: params.questionType,
      questionTypeDescription: questionTypeDescriptions[params.questionType] || 'Follow standard expectations for this question type',
      language: params.language || 'en'
    };

    // Add scenario archetype for thinking profiling
    if (params.scenarioArchetype) {
      variables.scenarioArchetype = params.scenarioArchetype;
    }

    const normalizeContext = (contextValue) => {
      if (!contextValue) return null;
      if (typeof contextValue === 'object' && !Array.isArray(contextValue)) return contextValue;
      if (typeof contextValue === 'string') {
        try {
          const parsed = JSON.parse(contextValue);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return parsed;
          }
        } catch (error) {
          // Fall through to wrap as text
        }
        return { text: contextValue };
      }
      return null;
    };

    // Add optional contexts (only if provided and not empty)
    const studentContext = normalizeContext(params.studentContext);
    if (studentContext && Object.keys(studentContext).length > 0) {
      variables.studentContext = studentContext;
    }

    const topicContext = normalizeContext(params.topicContext);
    if (topicContext && Object.keys(topicContext).length > 0) {
      variables.topicContext = topicContext;
    }

    const cohortContext = normalizeContext(params.cohortContext);
    if (cohortContext && Object.keys(cohortContext).length > 0) {
      variables.cohortContext = cohortContext;
    }

    const assessmentContext = normalizeContext(params.assessmentContext);
    if (assessmentContext && Object.keys(assessmentContext).length > 0) {
      variables.assessmentContext = assessmentContext;
    }

    // Build prompt using aiService
    const prompt = await aiService.buildPrompt(templateName, variables);

    return prompt;
  },

  // ========================================================================
  // AI CALLING
  // ========================================================================

  /**
   * Call AI service
   * @private
   */
  _callAI: async function(prompt, params) {
    const options = {
      model: params.model || 'gpt-4',
      temperature: params.temperature ?? 0.7,
      maxTokens: 3000,
      responseFormat: 'json',
      provider: params.provider || 'openai',
      systemPrompt: params.assessmentType === 'traditional'
        ? 'You are an expert educational assessment designer creating high-quality traditional assessment questions with fixed correct answers.'
        : 'You are an expert cognitive assessment designer creating thinking profiling scenarios that reveal HOW students think and approach problems.'
    };

    try {
      const response = await aiService.callAI(prompt, options);
      return response;
    } catch (error) {
      sails.log.error('AI call failed in ProblemGenerationService:', error);
      throw new Error(`AI generation failed: ${error.message}`);
    }
  },

  // ========================================================================
  // ENRICHMENT
  // ========================================================================

  /**
   * Enrich problem with additional metadata
   * @private
   */
  _enrichProblem: function(problem, params) {
    const questionType = params.questionType;

    // -----------------------------------------------------------------------
    // 1. NORMALIZE answerOptions
    //    AI may return options[] without id fields. We ensure every option
    //    has a stable letter id (a, b, c ...) so correctAnswer can reference
    //    it deterministically and downstream validators stay id-independent.
    // -----------------------------------------------------------------------
    const rawOptions = problem.options || problem.answerOptions || [];
    const answerOptions = rawOptions.map((opt, idx) => ({
      id: opt.id || String.fromCharCode(97 + idx), // a, b, c, d …
      text: opt.text || opt.label || '',
      isCorrect: !!opt.isCorrect,
      explanation: opt.explanation || opt.rationale || null,
    }));

    // -----------------------------------------------------------------------
    // 2. DERIVE correctAnswer
    //    Build a type-aware correctAnswer object that is:
    //    - Structurally valid per Question model expectations
    //    - Independently verifiable by AI (not tied to exact wording)
    //    - A safe fallback when the AI omits or mis-structures the field
    // -----------------------------------------------------------------------
    const correctAnswer = this._deriveCorrectAnswer(problem, questionType, answerOptions);

    // -----------------------------------------------------------------------
    // 3. MAP Bloom's taxonomy level → cognitiveComplexity enum
    // -----------------------------------------------------------------------
    const bloomMap = {
      knowledge: 'remember',
      remembering: 'remember',
      remember: 'remember',
      comprehension: 'understand',
      understanding: 'understand',
      understand: 'understand',
      application: 'apply',
      applying: 'apply',
      apply: 'apply',
      analysis: 'analyze',
      analyzing: 'analyze',
      analyze: 'analyze',
      synthesis: 'create',
      evaluation: 'evaluate',
      evaluating: 'evaluate',
      evaluate: 'evaluate',
      create: 'create',
      creating: 'create',
    };
    const rawBloom = (problem.metadata?.bloomLevel || '').toLowerCase().trim();
    const cognitiveComplexity = bloomMap[rawBloom] || null;

    // -----------------------------------------------------------------------
    // 4. HOIST scalar fields out of AI metadata into model top-level fields
    // -----------------------------------------------------------------------
    const aiMeta = problem.metadata || {};
    const estimatedMinutes = aiMeta.estimatedMinutes || null;
    const estimatedTime = estimatedMinutes ? estimatedMinutes * 60 : null; // model stores seconds
    const tags = Array.isArray(aiMeta.tags) ? aiMeta.tags : [];
    const prerequisites = Array.isArray(aiMeta.prerequisites) ? aiMeta.prerequisites : [];
    const relatedConcepts = Array.isArray(aiMeta.keySkills) ? aiMeta.keySkills : [];

    // targetGrade: grade code string from GradingUtil (supports all levels, no 1-12 restriction)
    // params.derivedGrade is already a valid gradeCode set in generateProblem() via getGradeAndProficiency()
    let targetGrade = null;
    try {
      const gradeInfo = GradingUtil.getGradeByCode(params.derivedGrade);
      targetGrade = gradeInfo ? gradeInfo.code : null;
    } catch (e) {
      targetGrade = params.derivedGrade || null;
    }

    // -----------------------------------------------------------------------
    // 5. BUILD final enriched record — only known Question model fields
    // -----------------------------------------------------------------------
    const enriched = {
      // --- primitives from AI response ---
      problemStatement: problem.problemStatement,
      context: problem.context || null,
      instructions: problem.instructions || null,
      explanation: problem.answerExplanation || problem.explanation || null,
      hints: Array.isArray(problem.hints) ? problem.hints : [],
      solutionSteps: Array.isArray(problem.solutionSteps) ? problem.solutionSteps : [],

      // --- answer structure ---
      answerOptions,
      correctAnswer,
      alternativeAnswers: Array.isArray(problem.alternativeAnswers) ? problem.alternativeAnswers : [],

      // --- evaluation ---
      assessmentIntent: problem.assessmentIntent || {},
      evaluationRubric: problem.evaluationRubric || undefined,
      autoGradable: !['essay', 'code', 'interactive'].includes(questionType),
      partialCreditAllowed: ['multiple-select', 'matching', 'ordering'].includes(questionType),

      // --- classification ---
      type: questionType,
      language: params.language || 'en',
      cognitiveComplexity,
      tags,
      prerequisites,
      relatedConcepts,

      // --- difficulty / grade ---
      difficultyLevel: params.difficultyLevel,
      targetGrade,

      // --- topic linkage ---
      topicId: params.topicId
        || (Array.isArray(params.topics) && params.topics.length > 0 ? params.topics[0] : null),
      secondaryTopicIds: params.secondaryTopicIds
        || (Array.isArray(params.topics) ? params.topics.slice(1) : []),
      subTopics: params.subTopics || [],

      // --- time ---
      estimatedTime,

      // --- ownership / lifecycle ---
      title: (() => {
        // Prefer AI-generated title; fall back to topic-based label
        const aiTitle = (problem.title || '').trim();
        if (aiTitle) return aiTitle.substring(0, 120);
        return `${questionType} – ${(params.topics || []).join(', ')}`;
      })(),
      createdBy: params.createdBy,
      status: 'draft',

      // --- AI metadata (preserved + extended) ---
      metadata: {
        ...aiMeta,
        generatedBy: 'ai',
        aiProvider: params.provider || 'openai',
        aiModel: params.model || 'gpt-4',
        generationTimestamp: new Date().toISOString(),
        promptVersion: '1.0.0',
        assessmentType: params.assessmentType,
        ageRange: params.age || GradingUtil.getAgeRangeForGrade(params.derivedGrade),
      },
    };

    // Attach scenario archetype into metadata for thinking-profiling
    if (params.scenarioArchetype) {
      enriched.metadata.scenarioArchetype = params.scenarioArchetype;
    }

    return enriched;
  },

  /**
   * Derive a type-aware correctAnswer object from AI response.
   *
   * Strategy: build the most structurally correct answer possible from
   * whatever the AI returned, so downstream AI evaluation can verify it
   * based on content/meaning rather than exact wording.
   *
   * @private
   */
  _deriveCorrectAnswer: function(problem, questionType, answerOptions) {
    // --- MCQ: derive from the option flagged isCorrect ---
    if (questionType === 'multiple-choice') {
      const correct = answerOptions.find(o => o.isCorrect);
      if (correct) {
        return { selectedId: correct.id, text: correct.text };
      }
    }

    // --- Multiple-select: all options flagged isCorrect ---
    if (questionType === 'multiple-select') {
      const correct = answerOptions.filter(o => o.isCorrect);
      if (correct.length > 0) {
        return { selectedIds: correct.map(o => o.id), texts: correct.map(o => o.text) };
      }
    }

    // --- True/False: derive from option text or boolean ---
    if (questionType === 'true-false') {
      const correct = answerOptions.find(o => o.isCorrect);
      if (correct) {
        const val = correct.text.toLowerCase().trim();
        return { value: val === 'true' || val === 'yes', text: correct.text };
      }
    }

    // --- Ordering: derive sequence from option correctOrder if present ---
    if (questionType === 'ordering') {
      const sorted = [...answerOptions].sort((a, b) => (a.correctOrder || 0) - (b.correctOrder || 0));
      if (sorted.some(o => o.correctOrder !== undefined)) {
        return { sequence: sorted.map(o => o.id) };
      }
    }

    // --- Matching: derive pairs from matchesPromptId if present ---
    if (questionType === 'matching') {
      const pairs = answerOptions
        .filter(o => o.matchesPromptId)
        .map(o => ({ promptId: o.matchesPromptId, responseId: o.id }));
      if (pairs.length > 0) {
        return { pairs };
      }
    }

    // --- Numeric: parse from AI correctAnswer field ---
    if (questionType === 'numeric') {
      const raw = problem.correctAnswer;
      if (typeof raw === 'number') return { value: raw };
      if (typeof raw === 'object' && raw !== null) return raw;
      const parsed = parseFloat(raw);
      if (!isNaN(parsed)) return { value: parsed };
    }

    // --- Code types: wrap code + expected output ---
    if (['code', 'code-completion', 'code-correction', 'code-review', 'debugging', 'refactoring'].includes(questionType)) {
      return {
        code: problem.sampleCode || problem.correctAnswer?.code || null,
        expectedOutput: problem.expectedOutput || problem.correctAnswer?.expectedOutput || null,
        explanation: problem.answerExplanation || null,
      };
    }

    // --- Short-answer / fill-blank: wrap as text ---
    if (['short-answer', 'fill-blank'].includes(questionType)) {
      const raw = problem.correctAnswer;
      if (typeof raw === 'string') return { text: raw };
      if (typeof raw === 'object' && raw !== null) return raw;
      return { text: problem.answerExplanation || '' };
    }

    // --- Essay / scenario / system-design / scenario-analysis / interactive:
    //     No single correct answer — store evaluation criteria + key points
    //     so AI can validate based on content coverage, not exact wording ---
    if (['essay', 'scenario', 'system-design', 'scenario-analysis', 'interactive'].includes(questionType)) {
      const intent = problem.assessmentIntent || {};
      return {
        type: 'rubric-based',
        evaluationCriteria: problem.evaluationCriteria || null,
        requiredPoints: intent.contentCriteria?.requiredPoints || [],
        explanation: problem.answerExplanation || null,
      };
    }

    // --- Generic fallback: use whatever AI returned, or empty object ---
    if (problem.correctAnswer !== undefined && problem.correctAnswer !== null) {
      if (typeof problem.correctAnswer === 'object') return problem.correctAnswer;
      return { value: problem.correctAnswer };
    }

    return { raw: null };
  },

  // ========================================================================
  // DATABASE OPERATIONS
  // ========================================================================

  /**
   * Save problem to database
   * @private
   */
  _saveProblem: async function(problemData) {
    try {
      const question = await Question.create(problemData).fetch();
      
      sails.log.info('Problem saved to database:', {
        id: question.id,
        problemType: question.problemType,
        assessmentType: question.assessmentType,
        difficultyLevel: question.difficultyLevel
      });

      return question;

    } catch (error) {
      sails.log.error('Error saving problem to database:', error);
      throw new Error(`Failed to save problem: ${error.message}`);
    }
  },

  // ========================================================================
  // BATCH GENERATION
  // ========================================================================

  /**
   * Generate multiple problems in batch
   * 
   * @param {Object} batchParams - Parameters for batch generation
   * @param {Number} batchParams.count - Number of problems to generate
   * @param {Object} batchParams.baseParams - Base parameters for all problems
   * @param {Array<Object>} batchParams.variations - Array of variation parameters (optional)
   * @param {Boolean} batchParams.parallel - Generate in parallel (default: false)
   * 
   * @returns {Promise<Array<Object>>} - Array of generated problems
   * 
   * @example
   * const problems = await ProblemGenerationService.generateBatch({
   *   count: 5,
   *   baseParams: {
   *     domain: 'JavaScript',
   *     assessmentType: 'traditional',
   *     createdBy: 'user123'
   *   },
   *   variations: [
   *     { topics: ['closures'], difficultyLevel: 20, questionType: 'multiple-choice' },
   *     { topics: ['promises'], difficultyLevel: 30, questionType: 'code-completion' },
   *     { topics: ['async/await'], difficultyLevel: 40, questionType: 'debugging' }
   *   ]
   * });
   */
  generateBatch: async function(batchParams) {
    try {
      const { count, baseParams, variations, parallel } = batchParams;

      if (!count || count < 1) {
        throw new Error('count must be at least 1');
      }

      if (!baseParams) {
        throw new Error('baseParams is required');
      }

      const problems = [];
      const promises = [];

      for (let i = 0; i < count; i++) {
        // Merge base params with variation if provided
        const params = variations && variations[i]
          ? { ...baseParams, ...variations[i] }
          : baseParams;

        if (parallel) {
          promises.push(this.generateProblem(params));
        } else {
          const problem = await this.generateProblem(params);
          problems.push(problem);
        }
      }

      // If parallel, wait for all
      if (parallel) {
        const results = await Promise.allSettled(promises);
        
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            problems.push(result.value);
          } else {
            sails.log.error(`Batch generation failed for problem ${index}:`, result.reason);
          }
        });
      }

      return problems;

    } catch (error) {
      sails.log.error('Error in batch generation:', error);
      throw new Error(`Batch generation failed: ${error.message}`);
    }
  },

  // ========================================================================
  // UTILITY METHODS
  // ========================================================================

  /**
   * Get supported question types
   * 
   * @returns {Array<String>} - List of supported question types
   */
  getSupportedQuestionTypes: function() {
    return [
      'multiple-choice',
      'true-false',
      'fill-in-blank',
      'short-answer',
      'code-completion',
      'code-correction',
      'code-review',
      'system-design',
      'scenario-analysis',
      'debugging',
      'refactoring',
      'interactive'
    ];
  },

  /**
   * Get supported assessment types
   * 
   * @returns {Array<String>} - List of supported assessment types
   */
  getSupportedAssessmentTypes: function() {
    return ['traditional', 'thinking-profiling'];
  },

  /**
   * Validate question structure without generating
   * 
   * @param {Object} questionData - Question data to validate
   * @returns {Object} - Validation result
   */
  validateQuestionStructure: function(questionData) {
    const errors = [];
    const warnings = [];

    // Check required fields
    const requiredFields = ['problemStatement', 'problemType', 'domain', 'difficultyLevel'];
    requiredFields.forEach(field => {
      if (!questionData[field]) {
        errors.push(`Missing required field: ${field}`);
      }
    });

    // Check difficulty range
    if (questionData.difficultyLevel && (questionData.difficultyLevel < 1 || questionData.difficultyLevel > 60)) {
      errors.push('difficultyLevel must be between 1 and 60');
    }

    // Check question type specific requirements
    if (questionData.questionType === 'multiple-choice') {
      if (!questionData.options || !Array.isArray(questionData.options)) {
        errors.push('Multiple-choice questions must have options array');
      } else {
        const correctCount = questionData.options.filter(opt => opt.isCorrect).length;
        if (correctCount !== 1) {
          errors.push('Multiple-choice must have exactly one correct answer');
        }
      }
    }

    // Check thinking profiling requirements
    if (questionData.assessmentType === 'thinking-profiling') {
      if (!questionData.scenarioArchetypeId) {
        errors.push('Thinking profiling questions must have scenarioArchetypeId');
      }

      if (!questionData.evaluationGuidance) {
        warnings.push('Thinking profiling questions should have evaluationGuidance');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

};

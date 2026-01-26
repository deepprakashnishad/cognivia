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
      // Step 1: Validate input parameters
      this._validateParams(params);

      // Step 2: Derive grade and proficiency from difficulty level
      const { grade, proficiency } = this._deriveGradeAndProficiency(params.difficultyLevel);

      // Step 3: Load scenario archetype if thinking-profiling
      let scenarioArchetype = null;
      if (params.assessmentType === 'thinking-profiling') {
        scenarioArchetype = this._loadScenarioArchetype(params.scenarioArchetypeId);
      }

      // Step 4: Build AI prompt
      const prompt = await this._buildPrompt({
        ...params,
        derivedGrade: grade,
        derivedProficiency: proficiency,
        scenarioArchetype
      });

      // Step 5: Call AI
      const aiResponse = await this._callAI(prompt, params);

      // Step 6: Validate AI output
      const validatedProblem = this._validateAIOutput(aiResponse, params);

      // Step 7: Enrich problem with metadata
      const enrichedProblem = this._enrichProblem(validatedProblem, {
        ...params,
        derivedGrade: grade,
        derivedProficiency: proficiency,
        scenarioArchetypeId: params.scenarioArchetypeId
      });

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

    const validQuestionTypes = [
      'multiple-choice', 'true-false', 'fill-in-blank', 'short-answer',
      'code-completion', 'code-correction', 'code-review', 'system-design',
      'scenario-analysis', 'debugging', 'refactoring', 'interactive'
    ];
    if (!validQuestionTypes.includes(params.questionType)) {
      errors.push(`questionType must be one of: ${validQuestionTypes.join(', ')}`);
    }

    if (!params.assessmentType || !['traditional', 'thinking-profiling'].includes(params.assessmentType)) {
      errors.push('assessmentType must be either "traditional" or "thinking-profiling"');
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
    const GradingUtil = require('../utils/grading');
    const gradeInfo = GradingUtil.getGradeAndProficiency(difficultyLevel);
    
    return {
      grade: gradeInfo.grade,
      proficiency: gradeInfo.proficiency
    };
  },

  // ========================================================================
  // SCENARIO ARCHETYPE
  // ========================================================================

  /**
   * Load scenario archetype configuration
   * @private
   */
  _loadScenarioArchetype: function(archetypeId) {
    const ScenarioArchetypes = require('../../config/scenario_archetypes');
    
    const archetype = ScenarioArchetypes.getScenarioArchetypeById(archetypeId);
    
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
    const templateName = params.assessmentType === 'traditional' 
      ? 'problem_generation_traditional'
      : 'problem_generation_thinking_profiling';

    // Prepare variables for template
    const variables = {
      topics: params.topics,
      domain: params.domain,
      difficultyLevel: params.difficultyLevel,
      derivedGrade: params.derivedGrade,
      derivedProficiency: params.derivedProficiency,
      questionType: params.questionType,
      language: params.language || 'en'
    };

    // Add scenario archetype for thinking profiling
    if (params.scenarioArchetype) {
      variables.scenarioArchetype = params.scenarioArchetype;
    }

    // Add optional contexts (only if provided and not empty)
    if (params.studentContext && Object.keys(params.studentContext).length > 0) {
      variables.studentContext = JSON.stringify(params.studentContext, null, 2);
    }

    if (params.topicContext && Object.keys(params.topicContext).length > 0) {
      variables.topicContext = JSON.stringify(params.topicContext, null, 2);
    }

    if (params.cohortContext && Object.keys(params.cohortContext).length > 0) {
      variables.cohortContext = JSON.stringify(params.cohortContext, null, 2);
    }

    if (params.assessmentContext && Object.keys(params.assessmentContext).length > 0) {
      variables.assessmentContext = JSON.stringify(params.assessmentContext, null, 2);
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
    // Ensure all required Question model fields are present
    const enriched = {
      ...problem,
      
      // Core identification
      domain: params.domain,
      topics: params.topics,
      
      // Difficulty and grading
      difficultyLevel: params.difficultyLevel,
      grade: params.derivedGrade,
      proficiency: params.derivedProficiency,
      
      // Question configuration
      problemType: params.questionType,
      questionType: params.questionType,
      assessmentType: params.assessmentType,
      language: params.language || 'en',
      
      // Ownership
      createdBy: params.createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
      
      // Status
      status: 'draft',
      isActive: true,
      
      // AI metadata
      metadata: {
        ...(problem.metadata || {}),
        generatedBy: 'ai',
        aiProvider: params.provider || 'openai',
        aiModel: params.model || 'gpt-4',
        generationTimestamp: new Date().toISOString(),
        promptVersion: '1.0.0'
      }
    };

    // Add scenario archetype for thinking profiling
    if (params.assessmentType === 'thinking-profiling' && params.scenarioArchetypeId) {
      enriched.scenarioArchetypeId = params.scenarioArchetypeId;
      enriched.metadata.scenarioArchetypeId = params.scenarioArchetypeId;
    }

    // Ensure metadata exists and add estimatedMinutes if not present
    if (!enriched.metadata.estimatedMinutes && problem.metadata?.estimatedMinutes) {
      enriched.metadata.estimatedMinutes = problem.metadata.estimatedMinutes;
    }

    // Add age range based on grade
    enriched.ageRange = this._getAgeRangeFromGrade(params.derivedGrade);

    return enriched;
  },

  /**
   * Get age range from grade level
   * @private
   */
  _getAgeRangeFromGrade: function(grade) {
    // Approximate age mapping
    const gradeAgeMap = {
      1: '6-7', 2: '7-8', 3: '8-9', 4: '9-10', 5: '10-11', 6: '11-12',
      7: '12-13', 8: '13-14', 9: '14-15', 10: '15-16', 11: '16-17', 12: '17-18'
    };

    return gradeAgeMap[grade] || '18+';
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

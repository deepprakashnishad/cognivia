/**
 * AICurriculumService.js
 *
 * AI provider integration for curriculum generation.
 *
 * CRITICAL CONSTRAINTS:
 * - Generates curriculum for ONE grade at a time (never batch)
 * - AI receives grade metadata but does NOT decide grade list
 * - Returns structured JSON only (no markdown, no prose)
 * - Must respect topic domain, difficulty bands, and bloom levels
 *
 * SEPARATION OF CONCERNS:
 * - CurriculumGenerationService decides WHICH grades to generate
 * - AICurriculumService generates content FOR a specific grade
 * - CurriculumValidationService validates the output
 *
 * @description :: AI-powered skill matrix generation (one grade at a time)
 */

'use strict';

module.exports = {

  /**
   * Generate skill matrix content for a single grade using AI.
   *
   * DETERMINISM GUARANTEE:
   * - Grade is pre-determined by caller
   * - AI only generates content structure, not grade selection
   *
   * @param {Object} topic - Topic record
   * @param {Object} grade - Grade metadata from GRADES constant
   * @param {string} [board] - Optional board identifier
   * @returns {Promise<Object>} Generated skill matrix DTO
   */
  generateSkillMatrix: async function(topic, grade, board = null) {
    try {
      sails.log.info(
        `[AICurriculumService] Generating curriculum for ${topic.slug} / ${grade.code}`
      );

      // Build prompt using aiService (validation happens here)
      const prompt = await this._buildGenerationPrompt(topic, grade, board);

      // Call AI using aiService and aiProvider
      const options = {
        model: 'gpt-4',
        temperature: 0.7,
        maxTokens: 3000,
        responseFormat: 'json',
        provider: 'openai',
      };

      const generatedContent = await aiService.callAI(prompt, options);

      return generatedContent;

    } catch (error) {
      // Handle validation errors (don't call AI if validation fails)
      if (error.code === 'VALIDATION_ERROR') {
        sails.log.warn(
          `[AICurriculumService] Validation failed for ${grade.code}. AI call prevented.`
        );
        // Preserve the validation error with details
        const validationError = new Error(error.message);
        validationError.code = 'VALIDATION_ERROR';
        validationError.details = error.details;
        validationError.gradeCode = grade.code;
        throw validationError;
      }
      
      sails.log.error(
        `[AICurriculumService] Generation failed for ${grade.code}:`,
        error
      );
      
      // Fallback to mock in development (only for non-validation errors)
      if (process.env.NODE_ENV === 'development') {
        sails.log.warn('[AICurriculumService] Using mock content as fallback');
        return this._generateMockContent(topic, grade, board);
      }
      
      throw new Error(`AI generation failed: ${error.message}`);
    }
  },

  /**
   * Build AI generation prompt using standard aiService pattern.
   *
   * @param {Object} topic
   * @param {Object} grade - From GRADES constant
   * @param {String} board
   * @returns {Promise<String>}
   * @private
   */
  _buildGenerationPrompt: async function(topic, grade, board) {
    // Calculate difficulty range for this grade
    const grading = require('../utils/grading');
    const PROFICIENCY_LEVELS = grading.PROFICIENCY_LEVELS_LENGTH;
    const baseScore = (grade.order - 1) * PROFICIENCY_LEVELS + 1;
    const difficultyRangeMin = baseScore;
    const difficultyRangeMax = baseScore + PROFICIENCY_LEVELS - 1;

    // Load previous grade skills (if exists) for prerequisite mapping
    let previousGradeSkills = null;
    if (grade.order > 1) {
      const previousGrade = grading.GRADES.find(g => g.order === grade.order - 1);
      if (previousGrade) {
        const previousMatrix = await SkillMatrix.findOne({
          topic: topic.id,
          grade: previousGrade.code,
          isActive: true,
        });

        if (previousMatrix && previousMatrix.subTopics) {
          previousGradeSkills = previousMatrix.subTopics.map(st => ({
            name: st.name,
            complexity: st.complexity,
            difficultyWeight: st.difficultyWeight,
          }));
        }
      }
    }

    // Build prompt using aiService
    const prompt = await aiService.buildPrompt('curriculum_generation', {
      topicName: topic.name,
      topicDescription: topic.description || `Cognitive skills for ${topic.name}`,
      gradeCode: grade.code,
      ageGroup: grade.age,
      gradeOrder: grade.order,
      stage: grade.stage,
      board: board || null,
      difficultyRangeMin,
      difficultyRangeMax,
      previousGradeSkills: previousGradeSkills || [],
      topicContext: {
        slug: topic.slug,
        gradeRange: topic.gradeRange,
      },
    });

    return prompt;
  },

  /**
   * Generate mock content for development/testing.
   *
   * Fallback for when AI provider is unavailable.
   * Each grade has 5 proficiency levels (Novice → Expert).
   *
   * @param {Object} topic
   * @param {Object} grade
   * @param {string} [board]
   * @returns {Object}
   * @private
   */
  _generateMockContent: function(topic, grade, board) {
    const grading = require('../utils/grading');
    const PROFICIENCY_LEVELS = grading.PROFICIENCY_LEVELS_LENGTH;
    const baseScore = grading.getDifficultyScore(grade.code, 'Novice');

    return {
      subTopics: [
        {
          name: `${topic.name} - Fundamentals (${grade.code})`,
          description: `Core concepts and foundational understanding for ${topic.name}`,
          complexity: 'basic',
          difficultyWeight: baseScore,
          allowedResources: ['notes', 'calculator'],
        },
        {
          name: `${topic.name} - Application (${grade.code})`,
          description: 'Applying concepts to solve real-world problems',
          complexity: 'intermediate',
          difficultyWeight: 3,
          allowedResources: ['calculator', 'notes', 'google'],
        },
        {
          name: `${topic.name} - Advanced Concepts (${grade.code})`,
          description: 'Complex problem-solving and pattern recognition',
          complexity: 'advanced',
          difficultyWeight: 5,
          allowedResources: ['ai', 'google', 'calculator', 'notes'],
        },
      ],
      learningObjectives: [
        `Understand and apply core ${topic.name} concepts`,
        `Solve real-world problems using ${topic.name} skills`,
        'Analyze complex scenarios with multiple constraints',
      ],
      prerequisites: grade.order > 1
        ? [
            {
              grade: grading.GRADES[grade.order - 2].code,
              subTopicName: `${topic.name} - Fundamentals`,
            },
          ]
        : [],
      bloomLevels: ['understand', 'apply', 'analyze'],
      estimatedHours: Math.min(20, Math.max(5, grade.order)),
      difficultyRange: {
        min: baseScore,
        max: baseScore + PROFICIENCY_LEVELS - 1,
      },
    };
  },

};

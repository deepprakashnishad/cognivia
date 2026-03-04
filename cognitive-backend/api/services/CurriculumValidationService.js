/**
 * CurriculumValidationService.js
 *
 * Validates AI-generated skill matrix content before database persistence.
 *
 * VALIDATION PHILOSOPHY:
 * - Catch structural errors early (before DB write)
 * - Enforce business rules (difficulty bounds, bloom levels, etc.)
 * - Ensure curriculum consistency (ascending difficulty, valid prerequisites)
 * - Prevent data corruption from malformed AI output
 *
 * VALIDATION LAYERS:
 * 1. Schema validation (required fields, types)
 * 2. Business rules (difficulty ranges, stage complexity)
 * 3. Relational integrity (prerequisites, grade consistency)
 * 4. Domain constraints (bloom levels, complexity values)
 *
 * @description :: Validation service for AI-generated curriculum content
 */

'use strict';

module.exports = {

  /**
   * Validate AI-generated skill matrix DTO.
   *
   * Throws descriptive error if validation fails.
   * Returns nothing if valid (implicit success).
   *
   * @param {Object} skillMatrixDto - Generated content from AI
   * @param {Object} grade - Grade metadata from GRADES constant
   * @throws {Error} Validation error with specific message
   */
  validate: function(skillMatrixDto, grade) {
    // Layer 1: Schema validation
    this._validateSchema(skillMatrixDto);

    // Layer 2: Business rules
    this._validateBusinessRules(skillMatrixDto, grade);

    // Layer 3: Relational integrity
    this._validateRelationalIntegrity(skillMatrixDto, grade);

    // Layer 4: Domain constraints
    this._validateDomainConstraints(skillMatrixDto, grade);

    // Validation passed (no exception thrown)
    sails.log.verbose(
      `[CurriculumValidationService] Validation passed for ${grade.code}`
    );
  },

  /**
   * Validate required schema fields and types.
   *
   * @param {Object} dto
   * @throws {Error}
   * @private
   */
  _validateSchema: function(dto) {
    const requiredFields = [
      'subTopics',
      'learningObjectives',
      'bloomLevels',
      'difficultyRange',
    ];

    for (const field of requiredFields) {
      if (!dto[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Type checks
    if (!Array.isArray(dto.subTopics) || dto.subTopics.length === 0) {
      throw new Error('subTopics must be a non-empty array');
    }

    if (!Array.isArray(dto.learningObjectives) || dto.learningObjectives.length === 0) {
      throw new Error('learningObjectives must be a non-empty array');
    }

    if (!Array.isArray(dto.bloomLevels) || dto.bloomLevels.length === 0) {
      throw new Error('bloomLevels must be a non-empty array');
    }

    if (!dto.difficultyRange.min || !dto.difficultyRange.max) {
      throw new Error('difficultyRange must have min and max values');
    }

    // Validate each subTopic structure
    for (let i = 0; i < dto.subTopics.length; i++) {
      const subTopic = dto.subTopics[i];
      const requiredSubTopicFields = ['name', 'description', 'complexity', 'difficultyWeight'];

      for (const field of requiredSubTopicFields) {
        if (!subTopic[field]) {
          throw new Error(
            `subTopics[${i}] missing required field: ${field}`
          );
        }
      }
    }
  },

  /**
   * Validate business rules.
   *
   * @param {Object} dto
   * @param {Object} grade
   * @throws {Error}
   * @private
   */
  _validateBusinessRules: function(dto, grade) {
    const grading = require('../utils/grading');
    const MAX_SCORE = grading.getMaxScore();

    // Difficulty range must be within global bounds
    if (dto.difficultyRange.min < 1 || dto.difficultyRange.max > MAX_SCORE) {
      throw new Error(
        `difficultyRange [${dto.difficultyRange.min}, ${dto.difficultyRange.max}] ` +
        `exceeds allowed bounds [1, ${MAX_SCORE}]`
      );
    }

    if (dto.difficultyRange.min > dto.difficultyRange.max) {
      throw new Error(
        'difficultyRange.min cannot be greater than difficultyRange.max'
      );
    }

    // Validate bloom levels
    const ALLOWED_BLOOM_LEVELS = [
      'understand',
      'apply',
      'analyze',
      'evaluate',
      'create',
    ];

    for (const level of dto.bloomLevels) {
      if (!ALLOWED_BLOOM_LEVELS.includes(level)) {
        throw new Error(
          `Invalid bloom level: ${level}. ` +
          `Allowed: ${ALLOWED_BLOOM_LEVELS.join(', ')}`
        );
      }
    }

    // No 'remember' allowed (we train thinking, not memorization)
    if (dto.bloomLevels.includes('remember')) {
      throw new Error(
        'Bloom level "remember" is not allowed. Focus on higher-order thinking.'
      );
    }

    // Validate complexity values (each grade has 5 proficiency levels: basic → expert)
    const ALLOWED_COMPLEXITY = ['basic', 'intermediate', 'advanced', 'expert'];
    for (const subTopic of dto.subTopics) {
      if (!ALLOWED_COMPLEXITY.includes(subTopic.complexity)) {
        throw new Error(
          `Invalid complexity: ${subTopic.complexity}. ` +
          `Allowed: ${ALLOWED_COMPLEXITY.join(', ')}`
        );
      }
    }

    // Estimated hours sanity check
    if (dto.estimatedHours && (dto.estimatedHours < 0 || dto.estimatedHours > 100)) {
      throw new Error(
        `estimatedHours (${dto.estimatedHours}) must be between 0 and 100`
      );
    }
  },

  /**
   * Validate relational integrity.
   *
   * @param {Object} dto
   * @param {Object} grade
   * @throws {Error}
   * @private
   */
  _validateRelationalIntegrity: function(dto, grade) {
    // Validate subTopic uniqueness
    const subTopicNames = dto.subTopics.map(st => st.name);
    const uniqueNames = new Set(subTopicNames);

    if (uniqueNames.size !== subTopicNames.length) {
      throw new Error('subTopic names must be unique');
    }

    // Validate difficultyWeight ascending order
    for (let i = 1; i < dto.subTopics.length; i++) {
      const prev = dto.subTopics[i - 1].difficultyWeight;
      const curr = dto.subTopics[i].difficultyWeight;

      if (curr < prev) {
        throw new Error(
          `subTopics difficultyWeight must be in ascending order. ` +
          `Found: ${prev} > ${curr}`
        );
      }
    }

    // Validate prerequisites reference only lower grades
    if (dto.prerequisites && Array.isArray(dto.prerequisites)) {
      for (const prereq of dto.prerequisites) {
        if (!prereq.grade) {
          throw new Error('prerequisite missing grade field');
        }

        // Extract grade order from prerequisite grade code
        const prereqGradeCode = prereq.grade;
        const GRADES = sails.config.grading.GRADES;
        const prereqGrade = GRADES.find(g => g.code === prereqGradeCode);

        if (!prereqGrade) {
          throw new Error(
            `prerequisite references invalid grade: ${prereqGradeCode}`
          );
        }

        if (prereqGrade.order >= grade.order) {
          throw new Error(
            `prerequisite grade ${prereqGradeCode} (order ${prereqGrade.order}) ` +
            `cannot be same or higher than current grade ${grade.code} (order ${grade.order})`
          );
        }
      }
    }
  },

  /**
   * Validate domain-specific constraints.
   *
   * @param {Object} dto
   * @param {Object} grade
   * @throws {Error}
   * @private
   */
  _validateDomainConstraints: function(dto, grade) {
    // Validate difficultyWeight range (1-10)
    for (const subTopic of dto.subTopics) {
      if (subTopic.difficultyWeight < 1 || subTopic.difficultyWeight > 10) {
        throw new Error(
          `subTopic "${subTopic.name}" has invalid difficultyWeight: ${subTopic.difficultyWeight}. ` +
          `Must be between 1 and 10.`
        );
      }
    }

    // Validate complexity values
    const ALLOWED_COMPLEXITY = ['basic', 'intermediate', 'advanced', 'expert'];
    for (const subTopic of dto.subTopics) {
      if (!ALLOWED_COMPLEXITY.includes(subTopic.complexity)) {
        throw new Error(
          `Invalid complexity: ${subTopic.complexity}. ` +
          `Allowed: ${ALLOWED_COMPLEXITY.join(', ')}`
        );
      }
    }

    // Validate allowedResources (if present)
    if (dto.subTopics.some(st => st.allowedResources)) {
      const VALID_RESOURCES = [
        'calculator',
        'notes',
        'google',
        'ai',
        'paper',
        'pencil',
        'examples',
      ];

      for (const subTopic of dto.subTopics) {
        if (subTopic.allowedResources && Array.isArray(subTopic.allowedResources)) {
          for (const resource of subTopic.allowedResources) {
            if (!VALID_RESOURCES.includes(resource)) {
              throw new Error(
                `Invalid resource in subTopic "${subTopic.name}": ${resource}. ` +
                `Valid resources: ${VALID_RESOURCES.join(', ')}`
              );
            }
          }
        }
      }
    }
  },

};

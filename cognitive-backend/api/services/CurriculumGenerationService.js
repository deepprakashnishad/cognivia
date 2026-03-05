/**
 * CurriculumGenerationService.js
 *
 * Orchestrates deterministic AI-powered curriculum generation for topics.
 *
 * ARCHITECTURAL PRINCIPLES:
 * - Grade list is DETERMINISTIC: derived from GRADES constant + topic range
 * - AI generates ONE grade at a time (not batch)
 * - All generated content saved as reviewStatus='DRAFT'
 * - Existing APPROVED versions are never modified or deleted
 * - Manual teacher review required before activation
 * - Validation enforced before database persistence
 *
 * WORKFLOW:
 * 1. Admin triggers generation for a topic
 * 2. System computes allowed grades from GRADES constant
 * 3. For each grade: AI generates → validate → save as DRAFT
 * 4. Teacher reviews drafts manually
 * 5. Teacher activates approved versions
 *
 * @description :: Deterministic AI curriculum generation orchestrator
 */

'use strict';

const AICurriculumService = require('./AICurriculumService');
const CurriculumValidationService = require('./CurriculumValidationService');
const grading = require('../utils/grading');

module.exports = {

  /**
   * Generate curriculum for a topic across all applicable grades.
   *
   * DETERMINISM GUARANTEE:
   * - Grade list computed from GRADES constant, NOT from AI
   * - AI only generates content for pre-determined grades
   * - Existing approved content is never overwritten
   *
   * @param {Object} options
   * @param {string} options.topicSlug - Topic slug to generate curriculum for
   * @param {string} [options.board] - Optional board filter (CBSE, ICSE, etc.)
   * @param {boolean} [options.regenerate=false] - If true, regenerate even if approved exists
   * @returns {Promise<Object>} Generation summary
   */
  generateForTopic: async function({ topicSlug, board = null, regenerate = false }) {
    try {
      // ── Step 1: Fetch topic ────────────────────────────────────────────
      const topic = await Topic.findOne({ slug: topicSlug });

      if (!topic) {
        throw new Error(`Topic not found: ${topicSlug}`);
      }

      if (!topic.gradeRange || !topic.gradeRange.min || !topic.gradeRange.max) {
        throw new Error(`Topic ${topicSlug} has invalid gradeRange`);
      }

      sails.log.info(
        `[CurriculumGenerationService] Starting generation for topic: ${topic.name}`
      );

      // ── Step 2: Load GRADES constant ───────────────────────────────────
      const GRADES = grading.GRADES;

      if (!Array.isArray(GRADES) || GRADES.length === 0) {
        throw new Error('GRADES constant not found in grading utility');
      }

      // ── Step 3: Compute allowed grades (DETERMINISTIC) ─────────────────
      const allowedGrades = this._computeAllowedGrades(topic, GRADES);

      if (allowedGrades.length === 0) {
        sails.log.warn(
          `[CurriculumGenerationService] No grades match topic ${topicSlug} range`
        );
        return {
          processed: [],
          skipped: [],
          failed: [],
        };
      }

      sails.log.info(
        `[CurriculumGenerationService] Processing ${allowedGrades.length} grades: ` +
        allowedGrades.map(g => g.code).join(', ')
      );

      // ── Step 4: Generate curriculum for each grade ─────────────────────
      const results = {
        processed: [],
        skipped: [],
        failed: [],
      };

      for (const grade of allowedGrades) {
        try {
          // Check if approved version exists (unless regenerate=true)
          if (!regenerate) {
            const existing = await SkillMatrix.findOne({
              topicId: topic.id,
              grade: grade.code,
              board: board || null,
              reviewStatus: 'approved',
            });

            if (existing) {
              sails.log.info(
                `[CurriculumGenerationService] Skipping ${grade.code}: approved version exists`
              );
              results.skipped.push({
                gradeCode: grade.code,
                reason: 'approved_version_exists',
              });
              continue;
            }
          }

          // Generate curriculum via AI (ONE grade at a time)
          sails.log.info(
            `[CurriculumGenerationService] Generating curriculum for ${grade.code}...`
          );
          const generatedContent = await AICurriculumService.generateSkillMatrix(
            topic,
            grade,
            board
          );

          // const generatedContent = {
          //   applies: true,
          //   subTopics: [
          //     {
          //       name: 'Introduction to JavaScript',
          //       description: 'Introduction to JavaScript, its uses and basic syntax.',
          //       proficiencyLevel: 'novice',
          //       allowedResources: [Array],
          //       learningObjectives: [Array]
          //     },
          //     {
          //       name: 'Variables and Data Types',
          //       description: 'Understanding of JavaScript variables and different data types.',
          //       proficiencyLevel: 'developing',
          //       allowedResources: [Array],
          //       learningObjectives: [Array]
          //     },
          //     {
          //       name: 'Operators',
          //       description: 'Understanding of basic arithmetic and logical operators in JavaScript.',
          //       proficiencyLevel: 'developing',
          //       allowedResources: [Array],
          //       learningObjectives: [Array]
          //     },
          //     {
          //       name: 'Control Structures',
          //       description: 'Understanding of control structures like conditionals and loops.',
          //       proficiencyLevel: 'competent',
          //       allowedResources: [],
          //       learningObjectives: []
          //     },
          //     {
          //       name: 'Functions',
          //       description: 'Understanding of JavaScript functions and their uses.',
          //       proficiencyLevel: 'advanced',
          //       allowedResources: [],
          //       learningObjectives: []
          //     }
          //   ],
          //   learningObjectives: [
          //     'Understand the purpose and syntax of JavaScript',
          //     'Declare variables and identify data types',
          //     'Use arithmetic and logical operators',
          //     'Implement conditionals and loops',
          //     'Define and call functions'
          //   ],
          //   bloomLevels: [ 'understand', 'apply', 'analyze' ],
          //   difficultyRange: { min: 26, max: 30 },
          //   prerequisites: [ { grade: 'GRADE_5', subTopicName: 'Introduction to Programming' } ],
          //   estimatedHours: 12
          // };

          console.log('Generated content:', generatedContent);

          if(generatedContent.applies){
            try {
              // Validate generated content
              CurriculumValidationService.validate(generatedContent, grade);

              // Determine version number
              const existingVersions = await SkillMatrix.find({
                topicId: topic.id,
                grade: grade.code,
                board: board || null,
              }).sort('version DESC').limit(1);

              const nextVersion = existingVersions.length > 0
                ? (existingVersions[0].version || 1) + 1
                : 1;

              // Save as DRAFT (never auto-activate)
              const skillMatrix = await SkillMatrix.create({
                topicId: topic.id,
                grade: grade.code,
                gradeOrder: grade.order,
                stage: grade.stage,
                board: board || null,
                subTopics: generatedContent.subTopics,
                learningObjectives: generatedContent.learningObjectives,
                prerequisites: generatedContent.prerequisites || [],
                difficultyRange: generatedContent.difficultyRange,
                estimatedHours: generatedContent.estimatedHours || 0,
                bloomLevels: generatedContent.bloomLevels,
                realWorldApplications: generatedContent.realWorldApplications || [],
                commonMisconceptions: generatedContent.commonMisconceptions || [],
                reviewStatus: 'draft',
                isActive: false,
                generatedBy: 'ai',
                version: nextVersion,
              }).fetch();

              sails.log.info(
                `[CurriculumGenerationService] Successfully generated ${grade.code} (version ${nextVersion})`
              );

              results.processed.push({
                gradeCode: grade.code,
                version: nextVersion,
                skillMatrixId: skillMatrix.id,
              });
            } catch (error) {
              sails.log.error(error);
              // Handle validation errors specifically
              if (gradeError.code === 'VALIDATION_ERROR') {
                sails.log.error(
                  `[CurriculumGenerationService] Validation failed for ${grade.code}. AI call prevented.`
                );
                results.failed.push({
                  gradeCode: grade.code,
                  error: 'Prompt validation failed',
                  details: gradeError.message,
                  type: 'validation',
                });
              } else {
                sails.log.error(
                  `[CurriculumGenerationService] Failed to generate ${grade.code}:`,
                  gradeError
                );
                results.failed.push({
                  gradeCode: grade.code,
                  error: gradeError.message,
                  type: 'generation',
                });
              }
            }
          }else{
            sails.log.info(`Skill matrix not generated for the grade because ${generatedContent.reason}`)
          }
          

        } catch (gradeError) {
          // Handle validation errors specifically
          if (gradeError.code === 'VALIDATION_ERROR') {
            sails.log.error(
              `[CurriculumGenerationService] Validation failed for ${grade.code}. AI call prevented.`
            );
            results.failed.push({
              gradeCode: grade.code,
              error: 'Prompt validation failed',
              details: gradeError.message,
              type: 'validation',
            });
          } else {
            sails.log.error(
              `[CurriculumGenerationService] Failed to generate ${grade.code}:`,
              gradeError
            );
            results.failed.push({
              gradeCode: grade.code,
              error: gradeError.message,
              type: 'generation',
            });
          }
        }
      }

      // Check if all grades failed due to validation
      if (results.failed.length > 0) {
        const allValidationErrors = results.failed.every(f => f.type === 'validation');
        if (allValidationErrors && results.processed.length === 0) {
          const validationError = new Error(
            'All grades failed due to validation errors. Please check the input data.'
          );
          validationError.code = 'VALIDATION_ERROR';
          validationError.details = results.failed;
          throw validationError;
        }
      }

      sails.log.info(
        `[CurriculumGenerationService] Generation complete. ` +
        `Processed: ${results.processed.length}, ` +
        `Skipped: ${results.skipped.length}, ` +
        `Failed: ${results.failed.length}`
      );

      return results;

    } catch (error) {
      sails.log.error('[CurriculumGenerationService] Generation failed:', error);
      throw error;
    }
  },

  /**
   * Compute allowed grades for a topic (DETERMINISTIC).
   *
   * RULES:
   * - grade.order must be within topic.gradeRange [min, max]
   * - If topic.professionalExtension === true, include higher stages
   * - Only grades from GRADES constant are allowed
   * - AI NEVER decides the grade list
   *
   * @param {Object} topic - Topic record
   * @param {Array} GRADES - GRADES constant from config
   * @returns {Array} Filtered grade objects
   * @private
   */
  _computeAllowedGrades: function(topic, GRADES) {
    const minGrade = topic.gradeRange.min;
    const maxGrade = topic.gradeRange.max;

    // Find grade orders for min/max codes
    const minGradeEntry = GRADES.find(g => g.order === minGrade);
    const maxGradeEntry = GRADES.find(g => g.order === maxGrade);

    if (!minGradeEntry || !maxGradeEntry) {
      throw new Error(
        `Invalid gradeRange codes: min=${minGrade}, max=${maxGrade}`
      );
    }

    const minOrder = minGradeEntry.order;
    const maxOrder = maxGradeEntry.order;

    // Filter grades within range
    let allowedGrades = GRADES.filter(grade => {
      return grade.order >= minOrder && grade.order <= maxOrder;
    });

    // If professionalExtension enabled, include higher stages
    if (topic.professionalExtension === true) {
      const higherGrades = GRADES.filter(grade => grade.order > maxOrder);
      allowedGrades = allowedGrades.concat(higherGrades);
    }

    return allowedGrades;
  },

};

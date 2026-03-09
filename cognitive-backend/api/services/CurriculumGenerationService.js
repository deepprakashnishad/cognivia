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
   * @param {Array<string>} [options.grades=[]] - Optional array of grade codes to generate (uses topic.grades if empty)
   * @param {string} [options.board] - Optional board filter (CBSE, ICSE, etc.)
   * @param {boolean} [options.regenerate=false] - If true, regenerate even if approved exists
   * @returns {Promise<Object>} Generation summary
   */
  generateForTopic: async function({ topicSlug, grades=[], board = null, regenerate = false }) {
    try {
      // ── Step 1: Fetch topic ────────────────────────────────────────────
      const topic = await Topic.findOne({ slug: topicSlug });

      if (!topic) {
        throw new Error(`Topic not found: ${topicSlug}`);
      }

      // Determine which grades to use: parameter grades or topic grades
      const targetGrades = (grades && grades.length > 0) ? grades : topic.grades;

      // Validate that target grades are defined
      if (!targetGrades || !Array.isArray(targetGrades) || targetGrades.length === 0) {
        throw new Error(
          `Topic "${topic.name}" is missing grades. Please add grades to the topic before generating curriculum.`
        );
      }

      if (!topic.gradeRange || !topic.gradeRange.min || !topic.gradeRange.max) {
        throw new Error(`Topic ${topicSlug} has invalid gradeRange`);
      }

      sails.log.info(
        `[CurriculumGenerationService] Starting generation for topic: ${topic.name} ` +
        `(using ${grades && grades.length > 0 ? 'specified' : 'topic'} grades: ${targetGrades.join(', ')})`
      );

      // ── Step 2: Load GRADES constant ───────────────────────────────────
      const GRADES = grading.GRADES;

      if (!Array.isArray(GRADES) || GRADES.length === 0) {
        throw new Error('GRADES constant not found in grading utility');
      }

      // ── Step 3: Compute allowed grades (DETERMINISTIC) ─────────────────
      // Filter target grades to only include valid grades from grading.GRADES
      const validGradeCodes = GRADES.map(g => g.code);
      const allowedGrades = GRADES.filter(grade => 
        targetGrades.includes(grade.code) && validGradeCodes.includes(grade.code)
      );

      if (allowedGrades.length === 0) {
        sails.log.warn(
          `[CurriculumGenerationService] No valid grades found for topic ${topicSlug}. ` +
          `Target grades: ${targetGrades.join(', ')}`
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
              grade: grade.code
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

          console.log('Generated content:', generatedContent);

          if(generatedContent.applies){
            try {
              // Validate generated content
              CurriculumValidationService.validate(generatedContent, grade);

              // ── Step 1: Create SubTopic records and collect slugs ─────────
              const subTopicSlugs = [];

              if (generatedContent.subTopics && generatedContent.subTopics.length > 0) {
                sails.log.info(
                  `[CurriculumGenerationService] Creating ${generatedContent.subTopics.length} sub-topics for ${grade.code}...`
                );

                for (const subTopicData of generatedContent.subTopics) {
                  // Map proficiencyLevel to complexity
                  let complexity = 'basic';
                  if (subTopicData.proficiencyLevel) {
                    const proficiencyMapping = {
                      'novice': 'basic',
                      'developing': 'intermediate',
                      'competent': 'intermediate',
                      'advanced': 'advanced',
                      'expert': 'expert'
                    };
                    complexity = proficiencyMapping[subTopicData.proficiencyLevel] || 'basic';
                  }
                  console.log('Sub-topic data:', subTopicData, 'Mapped complexity:', complexity);
                  try {
                    // Generate slug manually (beforeCreate hook may not fire with .fetch())
                    const slug = subTopicData.name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '');

                    // Try to create new sub-topic
                    const subTopic = await SubTopic.create({
                      slug: slug,
                      name: subTopicData.name,
                      description: subTopicData.description,
                      complexity: complexity,
                      learningOutcomes: subTopicData.learningObjectives || [],
                      resources: subTopicData.allowedResources || [],
                      metadata: {
                        proficiencyLevel: subTopicData.proficiencyLevel,
                        generatedBy: 'ai',
                        generatedForTopic: topic.id,
                        generatedForGrade: grade.code,
                      }
                    }).fetch();

                    sails.log.info(
                      `[CurriculumGenerationService] Created sub-topic: "${subTopic.name}" (slug: ${subTopic.slug})`
                    );

                    subTopicSlugs.push(subTopic.slug);

                  } catch (createError) {
                    // If unique constraint error (slug already exists), reuse existing sub-topic
                    if (createError.code === 'E_UNIQUE') {
                      // Generate slug same way the model does to find existing record
                      const slug = subTopicData.name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '');

                      const existingSubTopic = await SubTopic.findOne({ slug });

                      if (existingSubTopic) {
                        sails.log.info(
                          `[CurriculumGenerationService] Reusing existing sub-topic: "${existingSubTopic.name}" (slug: ${existingSubTopic.slug})`
                        );
                        subTopicSlugs.push(existingSubTopic.slug);
                      } else {
                        throw new Error(`Failed to create or find sub-topic: ${subTopicData.name}`);
                      }
                    } else {
                      throw createError;
                    }
                  }
                }

                sails.log.info(
                  `[CurriculumGenerationService] Created/reused ${subTopicSlugs.length} sub-topics for ${grade.code}`
                );
              }

              // ── Step 2: Determine version number ──────────────────────────
              const existingVersions = await SkillMatrix.find({
                topicId: topic.id,
                grade: grade.code,
                board: board || null,
              }).sort('version DESC').limit(1);

              const nextVersion = existingVersions.length > 0
                ? (existingVersions[0].version || 1) + 1
                : 1;

              // ── Step 3: Save SkillMatrix with sub-topic slugs ─────────────
              const skillMatrix = await SkillMatrix.create({
                topicId: topic.id,
                grade: grade.code,
                gradeOrder: grade.order,
                stage: grade.stage,
                board: board || null,
                subTopics: subTopicSlugs, // Array of slugs, not objects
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
                `[CurriculumGenerationService] Successfully generated ${grade.code} (version ${nextVersion}) with ${subTopicSlugs.length} sub-topics`
              );

              results.processed.push({
                gradeCode: grade.code,
                version: nextVersion,
                skillMatrixId: skillMatrix.id,
                subTopicsCreated: subTopicSlugs.length,
              });
            } catch (error) {
              sails.log.error(`[CurriculumGenerationService] Error generating ${grade.code}:`, error);
              // Handle validation errors specifically
              if (error.code === 'VALIDATION_ERROR') {
                sails.log.error(
                  `[CurriculumGenerationService] Validation failed for ${grade.code}. AI call prevented.`
                );
                results.failed.push({
                  gradeCode: grade.code,
                  error: 'Prompt validation failed',
                  details: error.message,
                  type: 'validation',
                });
              } else {
                sails.log.error(
                  `[CurriculumGenerationService] Failed to generate ${grade.code}:`,
                  error
                );
                results.failed.push({
                  gradeCode: grade.code,
                  error: error.message,
                  type: 'generation',
                });
              }
            }
          }else{
            sails.log.info(`Skill matrix not generated for the grade because ${generatedContent.reason}`)
          }
          

        } catch (gradeError) {
          // Catch errors from AI generation or other grade-level failures
          sails.log.error(
            `[CurriculumGenerationService] Failed to process ${grade.code}:`,
            gradeError
          );
          
          if (gradeError.code === 'VALIDATION_ERROR') {
            results.failed.push({
              gradeCode: grade.code,
              error: 'Validation failed',
              details: gradeError.message,
              type: 'validation',
            });
          } else {
            results.failed.push({
              gradeCode: grade.code,
              error: gradeError.message || 'Generation failed',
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
   * Regenerate curriculum for an existing skill matrix entry.
   * 
   * Fetches the skill matrix, generates new AI content for that grade,
   * and UPDATES the existing skill matrix (does not create new version).
   *
   * @param {Object} options
   * @param {string} options.skillMatrixId - ID of the skill matrix to regenerate
   * @returns {Promise<Object>} Regeneration result
   */
  regenerateSkillMatrix: async function({ skillMatrixId }) {
    try {
      // ── Step 1: Fetch existing skill matrix ────────────────────────────
      const skillMatrix = await SkillMatrix.findOne({ id: skillMatrixId });

      if (!skillMatrix) {
        throw new Error(`Skill matrix not found: ${skillMatrixId}`);
      }

      sails.log.info(
        `[CurriculumGenerationService] Regenerating skill matrix ${skillMatrixId} for grade ${skillMatrix.grade}`
      );

      // ── Step 2: Fetch related topic ────────────────────────────────────
      const topic = await Topic.findOne({ id: skillMatrix.topicId });

      if (!topic) {
        throw new Error(`Topic not found for skill matrix: ${skillMatrix.topicId}`);
      }

      // ── Step 3: Load GRADES constant and find grade details ────────────
      const GRADES = grading.GRADES;

      if (!Array.isArray(GRADES) || GRADES.length === 0) {
        throw new Error('GRADES constant not found in grading utility');
      }

      const grade = GRADES.find(g => g.code === skillMatrix.grade);

      if (!grade) {
        throw new Error(`Grade not found in GRADES constant: ${skillMatrix.grade}`);
      }

      // ── Step 4: Generate curriculum via AI ──────────────────────────────
      sails.log.info(
        `[CurriculumGenerationService] Calling AI for ${grade.code}...`
      );

      const generatedContent = await AICurriculumService.generateSkillMatrix(
        topic,
        grade,
        skillMatrix.board
      );

      console.log('Generated content:', generatedContent);

      if (!generatedContent.applies) {
        sails.log.info(
          `[CurriculumGenerationService] Topic not applicable for ${grade.code}: ${generatedContent.reason}`
        );
        return {
          success: false,
          reason: 'topic_not_applicable',
          message: generatedContent.reason,
        };
      }

      // ── Step 5: Validate generated content ──────────────────────────────
      CurriculumValidationService.validate(generatedContent, grade);

      // ── Step 6: Create SubTopic records and collect slugs ───────────────
      const subTopicSlugs = [];

      if (generatedContent.subTopics && generatedContent.subTopics.length > 0) {
        sails.log.info(
          `[CurriculumGenerationService] Creating ${generatedContent.subTopics.length} sub-topics for ${grade.code}...`
        );

        for (const subTopicData of generatedContent.subTopics) {
          // Map proficiencyLevel to complexity
          let complexity = 'basic';
          if (subTopicData.proficiencyLevel) {
            const proficiencyMapping = {
              'novice': 'basic',
              'developing': 'intermediate',
              'competent': 'intermediate',
              'advanced': 'advanced',
              'expert': 'expert'
            };
            complexity = proficiencyMapping[subTopicData.proficiencyLevel] || 'basic';
          }

          try {
            // Generate slug manually (beforeCreate hook may not fire with .fetch())
            const slug = subTopicData.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '');

            // Try to create new sub-topic
            const subTopic = await SubTopic.create({
              slug: slug,
              name: subTopicData.name,
              description: subTopicData.description,
              complexity: complexity,
              learningOutcomes: subTopicData.learningObjectives || [],
              resources: subTopicData.allowedResources || [],
              metadata: {
                proficiencyLevel: subTopicData.proficiencyLevel,
                generatedBy: 'ai',
                generatedForTopic: topic.id,
                generatedForGrade: grade.code,
              }
            }).fetch();

            sails.log.info(
              `[CurriculumGenerationService] Created sub-topic: "${subTopic.name}" (slug: ${subTopic.slug})`
            );

            subTopicSlugs.push(subTopic.slug);

          } catch (createError) {
            // If unique constraint error (slug already exists), reuse existing sub-topic
            if (createError.code === 'E_UNIQUE') {
              // Generate slug same way the model does to find existing record
              const slug = subTopicData.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');

              const existingSubTopic = await SubTopic.findOne({ slug });

              if (existingSubTopic) {
                sails.log.info(
                  `[CurriculumGenerationService] Reusing existing sub-topic: "${existingSubTopic.name}" (slug: ${existingSubTopic.slug})`
                );
                subTopicSlugs.push(existingSubTopic.slug);
              } else {
                throw new Error(`Failed to create or find sub-topic: ${subTopicData.name}`);
              }
            } else {
              throw createError;
            }
          }
        }

        sails.log.info(
          `[CurriculumGenerationService] Created/reused ${subTopicSlugs.length} sub-topics for ${grade.code}`
        );
      }

      // ── Step 7: Update existing SkillMatrix ─────────────────────────────
      const updatedSkillMatrix = await SkillMatrix.updateOne({ id: skillMatrixId })
        .set({
          subTopics: subTopicSlugs, // Array of slugs, not objects
          learningObjectives: generatedContent.learningObjectives,
          prerequisites: generatedContent.prerequisites || [],
          difficultyRange: generatedContent.difficultyRange,
          estimatedHours: generatedContent.estimatedHours || 0,
          bloomLevels: generatedContent.bloomLevels,
          realWorldApplications: generatedContent.realWorldApplications || [],
          commonMisconceptions: generatedContent.commonMisconceptions || [],
          generatedBy: 'ai',
          updatedAt: Date.now(),
        });

      if (!updatedSkillMatrix) {
        throw new Error('Failed to update skill matrix');
      }

      sails.log.info(
        `[CurriculumGenerationService] Successfully regenerated skill matrix ${skillMatrixId} with ${subTopicSlugs.length} sub-topics`
      );

      return {
        success: true,
        skillMatrixId: skillMatrixId,
        gradeCode: grade.code,
        subTopicsCreated: subTopicSlugs.length,
        updated: true,
      };

    } catch (error) {
      sails.log.error('[CurriculumGenerationService] Regeneration failed:', error);
      throw error;
    }
  },

  // _computeAllowedGrades method removed - now using direct filtering from topic.grades

};

/**
 * GlobalCognitiveProfile.js
 *
 * Domain-independent cognitive profile for a student.
 *
 * ARCHITECTURAL POSITION:
 * This is Layer B of the two-layer cognitive profiling architecture.
 * It is the aggregate of cognitive signals observed ACROSS all domains.
 *
 * KEY PRINCIPLES:
 * - ONE record per student (unique constraint on studentId).
 * - Updated exclusively by AdaptiveSkillUpdateService — never directly.
 * - Uses convergence-based updates (asymptotic approach, no hard caps).
 * - Scores operate on the unified difficulty continuum: 1 → getMaxScore()
 *   from grading.js (currently 105 = 21 grades × 5 proficiency levels).
 *   This is NEVER hardcoded — always derived from grading.js at runtime.
 * - Represents HOW the student thinks, completely independent of correctness.
 *   Scores here update even on incorrect answers, because a wrong answer may
 *   still demonstrate strong analytical decomposition or abstraction.
 *
 * SEPARATION FROM StudentTopicSkill:
 * - StudentTopicSkill.masteryPercentage / currentDifficultyLevel → CORRECTNESS
 * - GlobalCognitiveProfile.globalCognitive.*                     → COGNITION
 * These two layers MUST NEVER cross-update each other.
 *
 * FIVE COGNITIVE DIMENSIONS (from cognitive_skill_mapping.js):
 * - logicalReasoning      ← ProblemFramingAccuracy technique
 * - abstraction           ← AbstractConceptUse technique
 * - problemDecomposition  ← MultiStepDecomposition technique
 * - patternRecognition    ← PatternIdentification technique
 * - analyticalDepth       ← DeepComparativeAnalysis technique
 *
 * @description :: Domain-independent aggregate cognitive profile (one per student)
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

const cognitiveSkillMapping = require('../../config/cognitive_skill_mapping');

module.exports = {

  tableName: 'global_cognitive_profiles',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Student ID
     *
     * Links to Student / AppUser model.
     * This is the unique key — one GlobalCognitiveProfile per student.
     */
    studentId: {
      type: 'string',
      required: true,
      columnName: 'student_id',
    },

    //  ╔═╗╔═╗╔═╗╔╗╔╦╔╦╗╦╦  ╦╔═╗  ╔╦╗╦╔╦╗╔═╗╔╗╔╔═╔═╗╦╔═╗╔╗╔╔═╗
    //  ║  ║ ║║ ╦║║║║ ║ ║╚╗╔╝║╣    ║║║║║║║║╣ ║║║╚═╗║ ║║ ║║║║╚═╗
    //  ╚═╝╚═╝╚═╝╝╚╝╩ ╩ ╩ ╚╝ ╚═╝  ═╩╝╩╩ ╩╚═╝╝╚╝╚═╝╚═╝╩╚═╝╝╚╝╚═╝

    /**
     * Global cognitive skill scores (JSON)
     *
     * Domain-independent cognitive proficiency across five dimensions.
     * All values are floats on the unified difficulty continuum:
     *   1.0 → grading.getMaxScore()  (currently 1.0–105.0)
     *
     * Scores are initialised to 1.0 and converge asymptotically toward the
     * student's demonstrated capability via AdaptiveSkillUpdateService.
     * They are NEVER hard-capped; convergence ensures they stay bounded.
     *
     * Structure:
     * {
     *   logicalReasoning:     <float>,  ← from ProblemFramingAccuracy technique
     *   abstraction:          <float>,  ← from AbstractConceptUse technique
     *   problemDecomposition: <float>,  ← from MultiStepDecomposition technique
     *   patternRecognition:   <float>,  ← from PatternIdentification technique
     *   analyticalDepth:      <float>   ← from DeepComparativeAnalysis technique
     * }
     */
    globalCognitive: {
      type: 'json',
      defaultsTo: {},
      columnName: 'global_cognitive',
    },

    //  ╔╦╗╔═╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Last updated at
     *
     * Timestamp of the most recent cognitive update applied by
     * AdaptiveSkillUpdateService.  ISO-8601 string.
     */
    lastUpdatedAt: {
      type: 'ref',
      columnType: 'datetime',
      required: true,
      columnName: 'last_updated_at',
    },

  },

  //  ╦  ╦╔═╗╔═╗╔═╗╦ ╦╔═╗╦  ╔═╗  ╦ ╦╔═╗╔═╗╦╔═╔═╗
  //  ║  ║╠╣ ║╣ ║  ╚╦╝║  ║  ║╣   ╠═╣║ ║║ ║╠╩╗╚═╗
  //  ╩═╝╩╚  ╚═╝╚═╝ ╩ ╚═╝╩═╝╚═╝  ╩ ╩╚═╝╚═╝╩ ╩╚═╝

  beforeCreate: async function(values, proceed) {
    // Initialise all cognitive skills to the minimum baseline if not already set
    if (!values.globalCognitive || Object.keys(values.globalCognitive).length === 0) {
      values.globalCognitive = cognitiveSkillMapping.buildDefaultCognitiveSkills();
    }

    if (!values.lastUpdatedAt) {
      values.lastUpdatedAt = new Date();
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    valuesToSet.lastUpdatedAt = new Date();
    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Find or create a GlobalCognitiveProfile for a student.
   *
   * Uses findOrCreate pattern to handle the common case where the record
   * may not yet exist for a first-time student.
   *
   * @param {string} studentId
   * @returns {Promise<Object>} The profile record (found or newly created)
   */
  findOrCreateForStudent: async function(studentId) {
    if (!studentId) {
      throw new Error('GlobalCognitiveProfile.findOrCreateForStudent: studentId is required');
    }

    let profile = await GlobalCognitiveProfile.findOne({ studentId });

    if (!profile) {
      profile = await GlobalCognitiveProfile.create({
        studentId,
        globalCognitive: cognitiveSkillMapping.buildDefaultCognitiveSkills(),
        lastUpdatedAt:   new Date().toISOString(),
      }).fetch();

      sails.log.info(`[GlobalCognitiveProfile] Created new profile for student: ${studentId}`);
    }

    return profile;
  },

};

/**
 * DomainCognitiveOverlay.js
 *
 * Domain-scoped cognitive skill overlay for a student.
 *
 * ARCHITECTURAL POSITION:
 * This is Layer B of the two-layer cognitive profiling architecture,
 * the domain-specific sibling of GlobalCognitiveProfile.
 *
 * KEY PRINCIPLES:
 * - ONE record per (studentId, domainId) pair.
 * - Captures how a student's cognitive skills EXPRESS themselves inside a
 *   specific domain (topic/subject area).
 * - NOT correctness-based — updates even on incorrect answers.
 *   A student who reasons well but answers wrong still advances cognition.
 * - Updated exclusively by AdaptiveSkillUpdateService.
 * - Scores use the same unified difficulty continuum as GlobalCognitiveProfile:
 *   1.0 → grading.getMaxScore()  (never hardcoded).
 *
 * RELATIONSHIP TO GlobalCognitiveProfile:
 * GlobalCognitiveProfile  = "How does this student think, regardless of domain?"
 * DomainCognitiveOverlay  = "How does this student's cognition manifest in domain X?"
 *
 * RELATIONSHIP TO StudentTopicSkill:
 * StudentTopicSkill       = "How CORRECT/COMPETENT is this student in domain X?"
 * DomainCognitiveOverlay  = "How COGNITIVELY MATURE is this student in domain X?"
 * These two co-exist on the same (studentId, topicId/domainId) but track
 * completely different dimensions and MUST NOT cross-update each other.
 *
 * @description :: Domain-scoped cognitive overlay (one per student–domain pair)
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

const cognitiveSkillMapping = require('../../config/cognitive_skill_mapping');

module.exports = {

  tableName: 'domain_cognitive_overlays',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Student ID
     *
     * Links to Student / AppUser model.
     * Part of the compound unique key: (studentId, domainId).
     */
    studentId: {
      type: 'string',
      required: true,
      columnName: 'student_id',
    },

    /**
     * Domain ID
     *
     * Identifies the domain (topic / subject area) for which this overlay
     * tracks cognitive expression.  Matches StudentTopicSkill.topicId.
     * Part of the compound unique key: (studentId, domainId).
     */
    domainId: {
      type: 'string',
      required: true,
      columnName: 'domain_id',
    },

    //  ╔═╗╔═╗╔═╗╔╗╔╦╔╦╗╦╦  ╦╔═╗  ╔═╗╦╔╔╦╗╦  ╦  ╔═╗
    //  ║  ║ ║║ ╦║║║║ ║ ║╚╗╔╝║╣   ╚═╗╠╩╗║║║║  ║  ╚═╗
    //  ╚═╝╚═╝╚═╝╝╚╝╩ ╩ ╩ ╚╝ ╚═╝  ╚═╝╩ ╩╩ ╩╩═╝╩═╝╚═╝

    /**
     * Cognitive skills within this domain (JSON)
     *
     * Identical dimensions to GlobalCognitiveProfile.globalCognitive, but
     * scoped to observations made inside this specific domain.
     * All values are floats: 1.0 → grading.getMaxScore().
     *
     * Updated via convergence formula in AdaptiveSkillUpdateService using
     * LEARNING_RATE_DOMAIN_OVERLAY = 0.18.
     *
     * Structure:
     * {
     *   logicalReasoning:     <float>,
     *   abstraction:          <float>,
     *   problemDecomposition: <float>,
     *   patternRecognition:   <float>,
     *   analyticalDepth:      <float>
     * }
     */
    cognitiveSkills: {
      type: 'json',
      defaultsTo: {},
      columnName: 'cognitive_skills',
    },

    //  ╔╦╗╔═╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Question count
     *
     * Total number of questions in this domain for which a cognitive update
     * has been applied.  Incremented by one each time AdaptiveSkillUpdateService
     * processes a snapshot for this (student, domain) pair.
     *
     * Useful for weighting the overlay's reliability in downstream reporting.
     */
    questionCount: {
      type: 'number',
      defaultsTo: 0,
      columnName: 'question_count',
    },

    /**
     * Last updated at
     *
     * Timestamp of the most recent cognitive update.  ISO-8601 string.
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
    if (!values.cognitiveSkills || Object.keys(values.cognitiveSkills).length === 0) {
      values.cognitiveSkills = cognitiveSkillMapping.buildDefaultCognitiveSkills();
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
   * Find or create a DomainCognitiveOverlay for a student–domain pair.
   *
   * @param {string} studentId
   * @param {string} domainId
   * @returns {Promise<Object>} The overlay record (found or newly created)
   */
  findOrCreateForStudentDomain: async function(studentId, domainId) {
    if (!studentId || !domainId) {
      throw new Error('DomainCognitiveOverlay.findOrCreateForStudentDomain: studentId and domainId are required');
    }

    let overlay = await DomainCognitiveOverlay.findOne({ studentId, domainId });

    if (!overlay) {
      overlay = await DomainCognitiveOverlay.create({
        studentId,
        domainId,
        cognitiveSkills: cognitiveSkillMapping.buildDefaultCognitiveSkills(),
        questionCount:   0,
        lastUpdatedAt:   new Date().toISOString(),
      }).fetch();

      sails.log.info(`[DomainCognitiveOverlay] Created overlay for student: ${studentId}, domain: ${domainId}`);
    }

    return overlay;
  },

};

/**
 * Topic.js
 *
 * Broad problem categories for cognitive assessment.
 * 
 * IMPORTANT:
 * - Topics are NOT syllabus units
 * - Topics are NOT grade-specific
 * - Topics are broad categories like "Logical Reasoning", "System Design", "Ethics"
 * - Same topic can appear across multiple grades with increasing difficulty
 * 
 * PURPOSE:
 * - Categorize scenarios and questions
 * - Enable cross-domain assessment (Math, CS, General reasoning)
 * - Support adaptive scenario selection
 * - Track student exposure to different problem types
 * 
 * EXAMPLES:
 * - "Logical Reasoning" (domain: General)
 * - "System Design" (domain: CS)
 * - "Optimization Problems" (domain: Math, CS)
 * - "Ethical Dilemmas" (domain: General)
 * - "Pattern Recognition" (domain: Math, General)
 * 
 * @description :: Broad problem categories (not syllabus units)
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'topics',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Topic name
     * Examples: "Logical Reasoning", "System Design", "Ethics"
     */
    name: {
      type: 'string',
      required: true,
      unique: true,
      maxLength: 200,
    },

    /**
     * Slug for URLs and identifiers
     * Auto-generated from name (e.g., "logical-reasoning")
     */
    slug: {
      type: 'string',
      required: true,
      unique: true,
      maxLength: 250,
    },

    /**
     * Detailed description of the topic
     * What kinds of problems fall under this category
     */
    description: {
      type: 'string',
      required: true,
      columnType: 'text',
    },

    /**
     * Domains where this topic is applicable
     * Can span multiple domains
     * 
     * Allowed values:
     * - Math: Mathematical reasoning, calculations, geometry, algebra
     * - CS: Computer science, algorithms, data structures, programming logic
     * - General: Logic, reasoning, ethics, decision-making
     * - Mixed: Cross-domain problems requiring multiple skills
     */
    domain: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Applicable grades for this topic
     * Array of grade codes indicating which grades can work on this topic
     * Examples: ['GRADE_6', 'GRADE_7', 'UNDERGRAD_YEAR_1']
     * If empty, topic is applicable to all grades
     */
    grades: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Is this topic currently active?
     * Inactive topics are not used for new scenario generation
     */
    isActive: {
      type: 'boolean',
      defaultsTo: true,
    },

    /**
     * Difficulty range applicable for this topic
     * { min: 1, max: 60 } - indicates this topic can appear at all difficulty levels
     * { min: 20, max: 50 } - indicates this topic is suitable for mid-range difficulties
     */
    difficultyRange: {
      type: 'json',
      defaultsTo: { min: 1, max: 105 },
    },

    /**
     * Grade range where this topic is most relevant
     * { min: 6, max: 12 } - suitable for grades 6-12
     * { min: 1, max: 12 } - suitable for all grades
     */
    gradeRange: {
      type: 'json',
      defaultsTo: { min: 1, max: 21 },
    },

    /**
     * Related topics (array of topic IDs)
     * Used for suggesting similar or progressive topics
     */
    relatedTopics: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Prerequisite topics (array of topic IDs)
     * Topics that should be mastered before this one
     */
    prerequisites: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Tags for searching and filtering
     * Examples: ['logic', 'critical-thinking', 'problem-solving']
     */
    tags: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Display order/priority
     * Lower numbers appear first in lists
     */
    displayOrder: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Icon or emoji for UI display
     * Examples: '🧩', '💡', '🔍', '🎯'
     */
    icon: {
      type: 'string',
      maxLength: 10,
      allowNull: true,
    },

    /**
     * Color code for UI (hex format)
     * Example: '#3B82F6'
     */
    color: {
      type: 'string',
      maxLength: 7,
      allowNull: true,
    },

    /**
     * Total number of scenarios/questions under this topic
     * Cached count for performance
     */
    scenarioCount: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Last time a scenario was added to this topic
     */
    lastScenarioAddedAt: {
      type: 'ref',
      columnType: 'datetime',
      },

    /**
     * Metadata (JSON)
     * Flexible field for additional data
     * Examples: cognitive_skills, bloom_taxonomy_level, etc.
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔═╗╔╦╗╔╗ ╔═╗╔╦╗╔═╗
    //  ║╣ ║║║╠╩╗║╣  ║║╚═╗
    //  ╚═╝╩ ╩╚═╝╚═╝═╩╝╚═╝
    // (none for now - associations defined separately)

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
    // Generate slug from name if not provided
    if (!values.slug && values.name) {
      values.slug = values.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    // Validate domain values
    const validDomains = ['Math', 'CS', 'General', 'Mixed'];
    if (values.domain && Array.isArray(values.domain)) {
      const invalidDomains = values.domain.filter(d => !validDomains.includes(d));
      if (invalidDomains.length > 0) {
        throw new Error(`Invalid domain values: ${invalidDomains.join(', ')}. Valid domains: ${validDomains.join(', ')}`);
      }
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Update slug if name is changed
    if (valuesToSet.name && !valuesToSet.slug) {
      valuesToSet.slug = valuesToSet.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    // Validate domain values if being updated
    const validDomains = ['Math', 'CS', 'General', 'Mixed'];
    if (valuesToSet.domain && Array.isArray(valuesToSet.domain)) {
      const invalidDomains = valuesToSet.domain.filter(d => !validDomains.includes(d));
      if (invalidDomains.length > 0) {
        throw new Error(`Invalid domain values: ${invalidDomains.join(', ')}. Valid domains: ${validDomains.join(', ')}`);
      }
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Check if topic is applicable for a given grade
   */
  isApplicableForGrade: function(grade) {
    if (!this.gradeRange) return true;
    return grade >= this.gradeRange.min && grade <= this.gradeRange.max;
  },

  /**
   * Check if topic is applicable for a given difficulty score
   */
  isApplicableForDifficulty: function(difficulty) {
    if (!this.difficultyRange) return true;
    return difficulty >= this.difficultyRange.min && difficulty <= this.difficultyRange.max;
  },

  /**
   * Check if topic includes a specific domain
   */
  hasDomain: function(domainName) {
    if (!this.domain || !Array.isArray(this.domain)) return false;
    return this.domain.includes(domainName);
  },

};

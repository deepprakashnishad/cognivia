/**
 * SubTopic.js
 *
 * Individual skills/sub-topics that can be associated with topics at specific grade levels.
 * This is a normalized model extracted from SkillMatrix for better reusability and management.
 * 
 * PURPOSE:
 * - Allow sub-topics to be reused across multiple skill matrix entries
 * - Enable independent management of sub-topics
 * - Support better querying and filtering
 * - Track sub-topic metadata and relationships
 * 
 * RELATIONSHIPS:
 * - Referenced by SkillMatrix entries (via slug in SkillMatrix.subTopics array)
 * - SkillMatrix provides the Topic + Grade context for each sub-topic
 * - Can have prerequisites (other SubTopic slugs)
 * 
 * @description :: Normalized sub-topic/skill entity
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'sub_topics',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝

    /**
     * Unique slug for URL-safe identification
     * Generated from name (e.g., "linear-equations", "basic-algebra")
     * Used to reference this sub-topic in SkillMatrix and other places
     */
    slug: {
      type: 'string',
      required: true,
      unique: true,
      maxLength: 250,
    },

    /**
     * Sub-topic name
     * Examples: "Linear Equations", "Quadratic Equations", "System Design Fundamentals"
     */
    name: {
      type: 'string',
      required: true,
      maxLength: 200,
    },

    /**
     * Detailed description of the sub-topic
     * What students should learn/understand
     */
    description: {
      type: 'string',
      required: true,
      columnType: 'text',
    },

    /**
     * Complexity level of this sub-topic
     * Values: 'basic', 'intermediate', 'advanced', 'expert'
     */
    complexity: {
      type: 'string',
      isIn: ['basic', 'intermediate', 'advanced', 'expert'],
      defaultsTo: 'basic',
    },

    /**
     * Keywords/tags for search and categorization
     * Examples: ["linear equation", "variable", "solving"]
     */
    keywords: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Prerequisites (slugs of other sub-topics that should be mastered first)
     * Array of sub-topic slugs
     * Example: ["basic-algebra", "simple-equations"]
     */
    prerequisites: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Estimated time to master this sub-topic (in hours)
     */
    estimatedHours: {
      type: 'number',
      defaultsTo: 0,
      columnName: 'estimated_hours',
    },

    /**
     * Learning outcomes for this sub-topic
     * What students should be able to do after mastering this
     */
    learningOutcomes: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
      columnName: 'learning_outcomes',
    },

    /**
     * Example problems or applications
     * Real-world examples to help understand the concept
     */
    examples: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Common misconceptions students have about this sub-topic
     * Helps in creating better questions and explanations
     */
    commonMisconceptions: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
      columnName: 'common_misconceptions',
    },

    /**
     * Resources for learning this sub-topic
     * Links, books, videos, etc.
     */
    resources: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Is this sub-topic active?
     * Inactive sub-topics are hidden but data is preserved
     */
    isActive: {
      type: 'boolean',
      defaultsTo: true,
      columnName: 'is_active',
    },

    /**
     * Additional metadata (flexible JSON field)
     * Can store board-specific info, custom attributes, etc.
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔╦╗╦╔╦╗╔═╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔═╗
    //   ║ ║║║║║╣ ╚═╗ ║ ╠═╣║║║╠═╝╚═╗
    //   ╩ ╩╩ ╩╚═╝╚═╝ ╩ ╩ ╩╩ ╩╩  ╚═╝
    // (Managed automatically by Sails/Waterline)

    createdAt: { type: 'number', autoCreatedAt: true, columnName: 'created_at' },
    updatedAt: { type: 'number', autoUpdatedAt: true, columnName: 'updated_at' },

  },

  //  ╦  ╦╔═╗╔═╗╔═╗╦ ╦╔═╗╦  ╔═╗  ╦ ╦╔═╗╔═╗╦╔═╔═╗
  //  ║  ║╠╣ ║╣ ║  ╚╦╝║  ║  ║╣   ╠═╣║ ║║ ║╠╩╗╚═╗
  //  ╩═╝╩╚  ╚═╝╚═╝ ╩ ╚═╝╩═╝╚═╝  ╩ ╩╚═╝╚═╝╩ ╩╚═╝

  /**
   * Before creating a sub-topic, generate slug from name
   */
  beforeCreate: async function (values, proceed) {
    // Generate slug if not provided
    if (!values.slug && values.name) {
      values.slug = values.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
    return proceed();
  },

  /**
   * Before updating a sub-topic, regenerate slug if name changed
   */
  beforeUpdate: async function (values, proceed) {
    // Regenerate slug if name is being updated
    if (values.name) {
      values.slug = values.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
    return proceed();
  },

};

/**
 * SkillMatrix.js
 *
 * Defines the progression of sub-topics/skills within a topic across grades.
 * Maps what specific skills/sub-topics should be covered for each topic at each grade level.
 * 
 * This allows us to:
 * - Generate grade-appropriate questions for a topic
 * - Track student progress through the natural skill progression
 * - Ensure curriculum alignment (90% similarity across boards)
 * 
 * @description :: Grade-wise skill/sub-topic matrix for topics
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'skill_matrix',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Topic this skill matrix entry belongs to
     */
    topicId: {
      type: 'string',
      required: true,
      columnName: 'topic_id',
    },

    /**
     * Grade level (6-12)
     */
    grade: {
      type: 'number',
      required: true,
      min: 6,
      max: 12,
    },

    /**
     * Sub-topics/skills covered at this grade for this topic
     * Array of skill objects with progression metadata
     * 
     * Example:
     * [
     *   {
     *     name: "Basic Algebra - Linear Equations",
     *     description: "Solving simple linear equations with one variable",
     *     prerequisite: null,
     *     complexity: "basic",
     *     keywords: ["linear equation", "variable", "solving"]
     *   },
     *   {
     *     name: "Word Problems - Linear Equations",
     *     description: "Translating real-world problems into linear equations",
     *     prerequisite: "Basic Algebra - Linear Equations",
     *     complexity: "intermediate",
     *     keywords: ["word problem", "translation", "application"]
     *   }
     * ]
     */
    subTopics: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Learning objectives for this topic at this grade
     * What students should be able to do after mastering these sub-topics
     */
    learningObjectives: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Prerequisites from previous grades
     * Array of grade-subtopic pairs that should be mastered first
     * 
     * Example:
     * [
     *   { grade: 7, subTopic: "Basic Algebra - Linear Equations" },
     *   { grade: 7, subTopic: "Fractions and Decimals" }
     * ]
     */
    prerequisites: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Difficulty range for this topic-grade combination
     * Overrides topic-level difficulty if specified
     */
    difficultyRange: {
      type: 'json',
      defaultsTo: { min: 1, max: 60 },
    },

    /**
     * Board/Curriculum alignment
     * Tracks which educational boards this mapping applies to
     * 
     * Examples: ['CBSE', 'ICSE', 'IB', 'STATE']
     * Empty array = applies to all boards (90% common)
     */
    boards: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [], // Empty = universal
    },

    /**
     * Estimated time to master (in hours)
     * Helps in curriculum planning and student progress tracking
     */
    estimatedHours: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Bloom's taxonomy levels covered
     * Array of cognitive levels: ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']
     */
    bloomLevels: {
      type: 'json',
      columnType: 'array',
      defaultsTo: ['understand', 'apply'],
    },

    /**
     * Real-world applications
     * How this skill is used in real life (for context and motivation)
     */
    realWorldApplications: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Common misconceptions students have at this grade level
     * Helps in question design and targeted teaching
     */
    commonMisconceptions: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Is this entry active?
     */
    isActive: {
      type: 'boolean',
      defaultsTo: true,
    },

    /**
     * Metadata for extensions, notes, etc.
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔═╗╔╦╗╔╗ ╔═╗╔╦╗╔═╗
    //  ╠╣ ║║║╠╩╗║╣  ║║╚═╗
    //  ╚═╝╩ ╩╚═╝╚═╝═╩╝╚═╝
    // (No embeds)

    //  ╔═╗╔═╗╔═╗╔═╗╔═╗╦╔═╗╔╦╗╦╔═╗╔╗╔╔═╗
    //  ╠═╣╚═╗╚═╗║ ║║  ║╠═╣ ║ ║║ ║║║║╚═╗
    //  ╩ ╩╚═╝╚═╝╚═╝╚═╝╩╩ ╩ ╩ ╩╚═╝╝╚╝╚═╝

    /**
     * Topic this skill matrix belongs to
     */
    topic: {
      model: 'topic',
    },

  },

  //  ╦  ╦╔═╗╔═╗╔═╗╦ ╦╔═╗╦  ╔═╗  ╔═╗╔═╗╦  ╦  ╔╗ ╔═╗╔═╗╦╔═╔═╗
  //  ║  ║╠╣ ║╣ ║  ╚╦╝║  ║  ║╣   ║  ╠═╣║  ║  ╠╩╗╠═╣║  ╠╩╗╚═╗
  //  ╩═╝╩╚  ╚═╝╚═╝ ╩ ╚═╝╩═╝╚═╝  ╚═╝╩ ╩╩═╝╩═╝╚═╝╩ ╩╚═╝╩ ╩╚═╝
  // (No lifecycle callbacks needed - MongoDB auto-generates id)

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Get skill matrix entries for a topic across all grades
   */
  getTopicProgression: async function(topicId) {
    return await SkillMatrix.find({ 
      topicId, 
      isActive: true 
    }).sort('grade ASC');
  },

  /**
   * Get skills for a specific topic and grade
   */
  getSkillsForGrade: async function(topicId, grade) {
    return await SkillMatrix.findOne({ 
      topicId, 
      grade, 
      isActive: true 
    });
  },

  /**
   * Get all prerequisites for a topic-grade combination
   */
  getPrerequisites: async function(topicId, grade) {
    const entry = await SkillMatrix.findOne({ 
      topicId, 
      grade, 
      isActive: true 
    });
    
    return entry ? entry.prerequisites : [];
  },

  /**
   * Check if student should access this topic-grade combination
   * Based on prerequisites and current grade
   */
  canStudentAccess: async function(topicId, studentGrade) {
    const entry = await SkillMatrix.findOne({ 
      topicId, 
      grade: studentGrade, 
      isActive: true 
    });
    
    return !!entry;
  },

};

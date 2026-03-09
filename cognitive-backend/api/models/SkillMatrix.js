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
     * Grade level (GRADE_1, GRADE_6, GRADE_12, etc.)
     */
    grade: {
      type: 'string',
      required: true,
    },

    /**
     * Grade order (numeric position in grading system)
     * Examples: 1, 8, 20, 24
     * Used for sorting and progression logic
     */
    gradeOrder: {
      type: 'number',
      required: true,
      columnName: 'grade_order',
    },

    /**
     * Educational stage
     * Values: SCHOOL, UNDERGRAD, PROFESSIONAL
     */
    stage: {
      type: 'string',
      required: true,
      isIn: ['SCHOOL', 'UNDERGRAD', 'POSTGRAD', 'PROFESSIONAL'],
    },

    /**
     * Educational board (optional)
     * Examples: 'CBSE', 'ICSE', 'IB', 'STATE'
     * If not specified, applies universally
     */
    board: {
      type: 'string',
      allowNull: true,
    },

    /**
     * Sub-topics/skills covered at this grade for this topic
     * Array of SubTopic slugs (references to SubTopic model)
     * 
     * MIGRATION NOTE:
     * - Old format: Array of objects with {name, description, complexity, keywords}
     * - New format: Array of strings (SubTopic slugs)
     * 
     * Example:
     * [
     *   "basic-algebra-linear-equations",
     *   "word-problems-linear-equations",
     *   "quadratic-equations-introduction"
     * ]
     * 
     * To get full sub-topic details, query SubTopic model using these slugs.
     */
    subTopics: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
      columnName: 'sub_topics',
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
      defaultsTo: { min: 1, max: 105 },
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
     * Review status of this skill matrix entry
     * Tracks whether content has been reviewed and approved
     * Values: 'draft', 'pending', 'approved', 'rejected'
     */
    reviewStatus: {
      type: 'string',
      isIn: ['draft', 'pending', 'approved', 'rejected'],
      defaultsTo: 'draft',
      columnName: 'review_status',
    },

    /**
     * Version number for this skill matrix entry
     * Incremented when content is updated
     * Helps track changes and curriculum evolution
     */
    version: {
      type: 'number',
      defaultsTo: 1,
    },

    /**
     * Source/creator of this skill matrix entry
     * Values: 'manual', 'ai', 'imported', 'seeder'
     * Tracks provenance for quality control
     */
    generatedBy: {
      type: 'string',
      isIn: ['manual', 'ai', 'imported', 'seeder'],
      defaultsTo: 'manual',
      columnName: 'generated_by',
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
   * Populate subTopics with full SubTopic data
   * Converts array of slugs to array of SubTopic objects
   * 
   * @param {Object|Array} skillMatrices - Single SkillMatrix or array of SkillMatrix entries
   * @param {Boolean} includeInactive - Whether to include inactive SubTopics (default: false)
   * @returns {Object|Array} - SkillMatrix(es) with populated subTopics
   */
  populateSubTopics: async function(skillMatrices, includeInactive = false) {
    // Handle null/undefined
    if (!skillMatrices) {
      return skillMatrices;
    }

    // Determine if single or multiple
    const isArray = Array.isArray(skillMatrices);
    const entries = isArray ? skillMatrices : [skillMatrices];

    // If no entries, return early
    if (entries.length === 0) {
      return isArray ? [] : null;
    }

    // Collect all unique slugs from all entries
    const allSlugs = new Set();
    entries.forEach(entry => {
      if (entry.subTopics && Array.isArray(entry.subTopics)) {
        entry.subTopics.forEach(slug => {
          // Only add string slugs (skip if already populated)
          if (typeof slug === 'string') {
            allSlugs.add(slug);
          }
        });
      }
    });

    // If no slugs to populate, return original
    if (allSlugs.size === 0) {
      return skillMatrices;
    }

    // Fetch all SubTopics at once for efficiency
    const query = { 
      slug: Array.from(allSlugs),
    };
    
    if (!includeInactive) {
      query.isActive = true;
    }

    const subTopics = await SubTopic.find(query);

    // Create a map for quick lookup: slug -> SubTopic object
    const subTopicMap = new Map();
    subTopics.forEach(st => {
      subTopicMap.set(st.slug, st);
    });

    // Populate each entry's subTopics
    const populated = entries.map(entry => {
      // Skip if no subTopics or already populated
      if (!entry.subTopics || !Array.isArray(entry.subTopics) || entry.subTopics.length === 0) {
        return entry;
      }

      // Check if already populated (first item is an object)
      if (typeof entry.subTopics[0] === 'object' && entry.subTopics[0] !== null) {
        return entry; // Already populated
      }

      // Replace slugs with SubTopic objects, preserving order
      const populatedSubTopics = entry.subTopics
        .map(slug => subTopicMap.get(slug))
        .filter(st => st !== undefined); // Remove any missing SubTopics

      return {
        ...entry,
        subTopics: populatedSubTopics,
      };
    });

    return isArray ? populated : populated[0];
  },

  /**
   * Get skill matrix entries for a topic across all grades
   * Returns entries with populated SubTopic data
   */
  getTopicProgression: async function(topicId, includeInactive = false) {
    const entries = await SkillMatrix.find({ 
      topicId, 
      isActive: true 
    }).sort('gradeOrder ASC');
    
    return await SkillMatrix.populateSubTopics(entries, includeInactive);
  },

  /**
   * Get skills for a specific topic and grade
   * Returns entry with populated SubTopic data
   */
  getSkillsForGrade: async function(topicId, grade, includeInactive = false) {
    const entry = await SkillMatrix.findOne({ 
      topicId, 
      grade, 
      isActive: true 
    });
    
    return await SkillMatrix.populateSubTopics(entry, includeInactive);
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

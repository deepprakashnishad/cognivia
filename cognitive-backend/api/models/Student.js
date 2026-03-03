/**
 * Student.js
 *
 * Student profile model for learning management.
 * 
 * CONSTITUTIONAL SEPARATION:
 * - Links to AppUser (authentication) via userId
 * - Contains educational/demographic data ONLY
 * - NO cognitive profiling data here (see separate profiling models)
 * - NO assessment data here (see separate assessment models)
 * 
 * PURPOSE:
 * - Store student demographic and educational information
 * - Support class management and student grouping
 * - Enable personalized learning paths
 * - Provide context for reporting (without exposing internal profiles)
 * 
 * @description :: Student profile for cognitive learning platform
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'students',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Reference to AppUser (authentication)
     * One-to-one relationship
     */
    userId: {
      type: 'string',
      required: true,
      unique: true,
      columnName: 'user_id',
    },

    /**
     * Full name of the student
     */
    fullName: {
      type: 'string',
      required: true,
      maxLength: 200,
    },

    /**
     * Date of birth
     * Used for age-appropriate content and maturity normalization
     */
    dateOfBirth: {
      type: 'ref',
      columnType: 'date',
      },

    /**
     * Gender
     * Optional, for reporting and grouping purposes only
     */
    gender: {
      type: 'string',
      isIn: ['male', 'female', 'other', 'prefer-not-to-say'],
      allowNull: true,
    },

    /**
     * Current grade level (grade code from grading.js GRADES registry)
     *
     * Accepts any code from the GRADES array in api/utils/grading.js,
     * covering school, undergrad, postgrad, and professional levels.
     *
     * Examples: 'GRADE_6', 'UNDERGRAD_YEAR_1', 'EARLY_PROFESSIONAL'
     * Updated whenever the student advances a level.
     */
    grade: {
      type: 'string',
      isIn: [
        'GRADE_1', 'GRADE_2', 'GRADE_3', 'GRADE_4', 'GRADE_5',
        'GRADE_6', 'GRADE_7', 'GRADE_8', 'GRADE_9', 'GRADE_10',
        'GRADE_11', 'GRADE_12',
        'UNDERGRAD_YEAR_1', 'UNDERGRAD_YEAR_2', 'UNDERGRAD_YEAR_3', 'UNDERGRAD_YEAR_4',
        'POSTGRAD_YEAR_1', 'POSTGRAD_YEAR_2',
        'EARLY_PROFESSIONAL', 'MID_PROFESSIONAL', 'SENIOR_PROFESSIONAL',
      ],
      required: true,
    },

    /**
     * School/Institution name
     */
    school: {
      type: 'string',
      maxLength: 300,
      allowNull: true,
    },

    /**
     * School board or educational system
     * Examples: CBSE, ICSE, IB, State Board, etc.
     */
    board: {
      type: 'string',
      maxLength: 100,
      allowNull: true,
    },

    /**
     * Academic year
     * Format: "2024-2025"
     */
    academicYear: {
      type: 'string',
      maxLength: 20,
      allowNull: true,
    },

    /**
     * Favorite subject
     * Self-reported, used for personalization
     */
    favoriteSubject: {
      type: 'string',
      maxLength: 100,
      allowNull: true,
    },

    /**
     * Learning preferences (JSON)
     * Examples: visual learner, auditory learner, kinesthetic, etc.
     */
    learningPreferences: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Preferred language for interface
     */
    preferredLanguage: {
      type: 'string',
      isIn: ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa'],
      defaultsTo: 'en',
    },

    /**
     * Guardian/Parent contact information (JSON)
     * { name, email, phone, relation }
     */
    guardianContact: {
      type: 'json',
      },

    /**
     * Emergency contact (JSON)
     * { name, phone, relation }
     */
    emergencyContact: {
      type: 'json',
      },

    /**
     * Enrollment date
     * When student joined the platform
     * Note: Set automatically in beforeCreate hook
     */
    enrollmentDate: {
      type: 'ref',
      columnType: 'datetime',
      required: true,
    },

    /**
     * Student status
     * - active: Currently enrolled and using platform
     * - inactive: Not currently using platform
     * - graduated: Completed grade 12
     * - transferred: Moved to different institution/platform
     */
    status: {
      type: 'string',
      isIn: ['active', 'inactive', 'graduated', 'transferred'],
      defaultsTo: 'active',
    },

    /**
     * Special needs or accommodations (JSON)
     * Optional, for accessibility and personalization
     * Examples: dyslexia, ADHD, visual impairment, extra time needed
     */
    accommodations: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Interests/Hobbies (JSON)
     * Used for personalized scenario generation
     */
    interests: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Timezone
     * For scheduling and time-based features
     */
    timezone: {
      type: 'string',
      defaultsTo: 'Asia/Kolkata',
    },

    /**
     * Avatar URL
     * Optional profile picture
     */
    avatarUrl: {
      type: 'string',
      allowNull: true,
    },

    /**
     * Bio/About
     * Optional student bio
     */
    bio: {
      type: 'string',
      allowNull: true,
      maxLength: 500,
    },

    /**
     * Last active timestamp
     * Updated when student logs in or performs actions
     */
    lastActiveAt: {
      type: 'ref',
      columnType: 'datetime',
      },

    /**
     * Metadata (JSON)
     * Flexible field for additional data
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔═╗╔╦╗╔╗ ╔═╗╔╦╗╔═╗
    //  ║╣ ║║║╠╩╗║╣  ║║╚═╗
    //  ╚═╝╩ ╩╚═╝╚═╝═╩╝╚═╝
    // (none for now - associations defined separately to respect boundaries)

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
    // Set enrollmentDate if not provided
    if (!values.enrollmentDate) {
      values.enrollmentDate = new Date();
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Update lastActiveAt if not explicitly set
    if (!valuesToSet.lastActiveAt) {
      valuesToSet.lastActiveAt = new Date();
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝
  // (Custom methods can be added here)

  /**
   * Get student age from date of birth
   */
  customToJSON: function() {
    // Remove sensitive data from JSON responses if needed
    return this;
  },

};

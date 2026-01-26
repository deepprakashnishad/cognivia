/**
 * AppUser.js
 *
 * Minimal user model for authentication and authorization ONLY.
 * 
 * Constitutional Principles:
 * - This model exists ONLY for authentication/authorization
 * - User identity is separate from student profiles or learning data
 * - No personal data beyond what's required for auth
 * - No thinking profiles, no assessment data here
 * 
 * @description :: A minimal user model for authentication and authorization
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'app_users',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Email address (optional - user may sign up with phone only)
     * Unique if provided
     * Used for email/password and OAuth (Gmail) authentication
     */
    email: {
      type: 'string',
      unique: true,
      isEmail: true,
      allowNull: true,
      maxLength: 200,
    },

    /**
     * Email verification status
     */
    emailVerified: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Phone number (optional - user may sign up with email only)
     * Unique if provided
     * Used for phone/OTP authentication
     * Format: E.164 (e.g., +1234567890)
     */
    phoneNumber: {
      type: 'string',
      unique: true,
      allowNull: true,
      maxLength: 20,
    },

    /**
     * Phone verification status
     */
    phoneVerified: {
      type: 'boolean',
      defaultsTo: false,
    },

    /**
     * Hashed password (bcrypt)
     * Optional - not used for OAuth or phone/OTP auth
     * Used only for email/password authentication
     */
    password: {
      type: 'string',
      protect: true, // Never include in JSON responses
      allowNull: true,
    },

    /**
     * Primary authentication method used by this user
     * Determines which credentials are required for login
     */
    authMethod: {
      type: 'string',
      isIn: ['email', 'phone', 'google', 'facebook'],
      required: true,
    },

    /**
     * OAuth provider ID (for Google, Facebook, etc.)
     * Unique per provider
     * Format: "google:123456789" or "facebook:987654321"
     */
    oauthProviderId: {
      type: 'string',
      unique: true,
      allowNull: true,
      maxLength: 255,
    },

    /**
     * User role for authorization
     * Determines what actions user can perform
     * 
     * Roles:
     * - student: Can take assessments, practice, view own progress
     * - educator: Can view student reports, assign scenarios, manage classes
     * - admin: Full system access
     * - guardian: Can view child's progress (read-only)
     * - system: System-level operations (background jobs, automated tasks)
     */
    role: {
      type: 'string',
      isIn: ['student', 'educator', 'admin', 'guardian', 'system'],
      defaultsTo: 'student',
    },

    /**
     * Account status
     * Controls whether user can authenticate
     */
    status: {
      type: 'string',
      isIn: ['active', 'suspended', 'deleted'],
      defaultsTo: 'active',
    },

    /**
     * Last login timestamp
     * Used for security monitoring and session management
     */
    lastLoginAt: {
      type: 'ref',
      columnType: 'datetime',
    },

    /**
     * Password reset token (if user requested password reset)
     * Expires after use or timeout
     */
    passwordResetToken: {
      type: 'string',
      protect: true,
      allowNull: true,
    },

    /**
     * Password reset token expiration
     */
    passwordResetExpires: {
      type: 'ref',
      columnType: 'datetime',
    },

    /**
     * Email verification token (for email verification)
     */
    emailVerificationToken: {
      type: 'string',
      protect: true,
      allowNull: true,
    },

    /**
     * Phone verification OTP (for phone verification)
     * Stored temporarily, expires quickly
     */
    phoneVerificationOTP: {
      type: 'string',
      protect: true,
      allowNull: true,
    },

    /**
     * Phone verification OTP expiration
     */
    phoneVerificationExpires: {
      type: 'ref',
      columnType: 'datetime',
    },

    //  ╔═╗╔╦╗╔╗ ╔═╗╔╦╗╔═╗
    //  ╠╣ ║║║╠╩╗║╣  ║║╚═╗
    //  ╚═╝╩ ╩╚═╝╚═╝═╩╝╚═╝
    // (No embeds - keeping model minimal)

    //  ╔═╗╔═╗╔═╗╔═╗╔═╗╦╔═╗╔╦╗╦╔═╗╔╗╔╔═╗
    //  ╠═╣╚═╗╚═╗║ ║║  ║╠═╣ ║ ║║ ║║║║╚═╗
    //  ╩ ╩╚═╝╚═╝╚═╝╚═╝╩╩ ╩ ╩ ╩╚═╝╝╚╝╚═╝
    // (No associations - auth/authz only, no student profiles here)

  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔═╗╔═╗╔╦╗╔╦╗╦╔╗╔╔═╗╔═╗
  //  ╚═╗║ ║╚═╗ ║ ║╣ ║║║  ╚═╗║╣  ║  ║ ║║║║║ ╦╚═╗
  //  ╚═╝╚═╝╚═╝ ╩ ╚═╝╩ ╩  ╚═╝╚═╝ ╩  ╩ ╩╝╚╝╚═╝╚═╝
  customToJSON: function() {
    // Remove protected fields from JSON responses
    return _.omit(this, [
      'password',
      'passwordResetToken',
      'passwordResetExpires',
      'emailVerificationToken',
      'phoneVerificationOTP',
      'phoneVerificationExpires',
    ]);
  },

  //  ╦  ╦╔═╗╔═╗╔═╗╦ ╦╔═╗╦  ╔═╗  ╦ ╦╔═╗╔═╗╦╔═╔═╗
  //  ║  ║╠╣ ║╣ ║  ╚╦╝║  ║  ║╣   ╠═╣║ ║║ ║╠╩╗╚═╗
  //  ╩═╝╩╚  ╚═╝╚═╝ ╩ ╚═╝╩═╝╚═╝  ╩ ╩╚═╝╚═╝╩ ╩╚═╝

  /**
   * Lifecycle callback: beforeCreate
   * Hash password before creating user
   */
  beforeCreate: async function(values, proceed) {
    // If password is provided, hash it
    if (values.password) {
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash(values.password, 10);
      values.password = hashedPassword;
    }

    // Validate: at least one authentication method must be provided
    if (!values.email && !values.phoneNumber && !values.oauthProviderId) {
      return proceed(new Error('User must have at least one authentication method (email, phone, or OAuth)'));
    }

    return proceed();
  },

  /**
   * Lifecycle callback: beforeUpdate
   * Hash password if it's being updated
   */
  beforeUpdate: async function(values, proceed) {
    // If password is being updated, hash it
    if (values.password) {
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash(values.password, 10);
      values.password = hashedPassword;
    }

    return proceed();
  },

};

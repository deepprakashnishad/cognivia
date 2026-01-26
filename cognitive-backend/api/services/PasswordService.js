/**
 * PasswordService.js
 * 
 * SECURE PASSWORD HASHING using bcrypt.
 * 
 * ARCHITECTURAL DECISIONS:
 * - bcrypt is industry standard for password hashing
 * - Salt rounds balance security vs performance (10 is standard)
 * - Async operations prevent blocking event loop at scale
 * 
 * SECURITY NOTES:
 * - Never store plain text passwords
 * - bcrypt includes salt automatically
 * - Comparison is timing-attack resistant
 * 
 * EXTENSIBILITY:
 * - This service isolates password logic
 * - Future auth providers (OAuth, SSO) won't use this service
 * - Clean separation of concerns
 */

const bcrypt = require('bcrypt');

module.exports = {

  /**
   * Hash password using bcrypt
   * @param {String} password - Plain text password
   * @returns {Promise<String>} Password hash
   */
  async hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  },

  /**
   * Compare password with hash
   * @param {String} password - Plain text password
   * @param {String} hash - Password hash from database
   * @returns {Promise<Boolean>} True if password matches
   */
  async comparePassword(password, hash) {
    return await bcrypt.compare(password, hash);
  },

  /**
   * Validate password strength
   * @param {String} password - Plain text password
   * @returns {Object} { valid: Boolean, errors: Array }
   */
  validatePasswordStrength(password) {
    const errors = [];

    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (password && password.length > 128) {
      errors.push('Password must be less than 128 characters');
    }

    // Additional rules can be added here
    // e.g., require uppercase, numbers, special characters

    return {
      valid: errors.length === 0,
      errors
    };
  }
};

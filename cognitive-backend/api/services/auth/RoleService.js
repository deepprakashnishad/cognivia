/**
 * RoleService.js
 * 
 * CENTRALIZED ROLE AUTHORITY
 * This service is the ONLY source of truth for role definitions and role logic.
 * 
 * RESPONSIBILITIES:
 * - Define all supported roles
 * - Normalize role values (case-safe, validated)
 * - Provide role comparison helpers
 * 
 * RULES:
 * ❌ No policy decisions here
 * ❌ No business logic
 * ❌ No request awareness
 * ❌ No permission checks
 * 
 * ✅ This service answers ONLY: "What role is this user?"
 * 
 * ARCHITECTURAL COMPLIANCE:
 * - Controllers MUST NOT check roles directly
 * - Services MUST NOT check roles directly
 * - AI logic MUST NOT check roles directly
 * - Only PolicyEvaluator may use RoleService internally
 */

module.exports = {

  /**
   * AUTHORITATIVE ROLE DEFINITIONS
   * These are the only valid roles in the system.
   */
  ROLES: {
    STUDENT: 'student',
    EDUCATOR: 'educator',
    ADMIN: 'admin',
    GUARDIAN: 'guardian',
    SYSTEM: 'system', // For system-level operations (background jobs, etc.)
  },

  /**
   * Role hierarchy for comparison operations
   * Higher number = more authority
   */
  ROLE_HIERARCHY: {
    student: 1,
    guardian: 2,
    educator: 3,
    admin: 4,
    system: 5, // System has highest authority
  },

  /**
   * Normalize a role value
   * Ensures case-insensitive, validated role
   * 
   * @param {string} role - Role to normalize
   * @returns {string} Normalized role
   * @throws {Error} If role is invalid
   */
  normalizeRole(role) {
    if (!role) {
      throw new Error('Role is required');
    }

    const normalized = role.toLowerCase().trim();
    const validRoles = Object.values(this.ROLES);

    if (!validRoles.includes(normalized)) {
      throw new Error(`Invalid role: ${role}. Valid roles: ${validRoles.join(', ')}`);
    }

    return normalized;
  },

  /**
   * Check if a role value is valid
   * 
   * @param {string} role - Role to validate
   * @returns {boolean} True if valid
   */
  isValidRole(role) {
    if (!role) return false;
    const normalized = role.toLowerCase().trim();
    return Object.values(this.ROLES).includes(normalized);
  },

  /**
   * Get all valid roles
   * 
   * @returns {string[]} Array of valid role strings
   */
  getAllRoles() {
    return Object.values(this.ROLES);
  },

  /**
   * Compare two roles by hierarchy
   * 
   * @param {string} role1 - First role
   * @param {string} role2 - Second role
   * @returns {number} -1 if role1 < role2, 0 if equal, 1 if role1 > role2
   */
  compareRoles(role1, role2) {
    const level1 = this.ROLE_HIERARCHY[this.normalizeRole(role1)];
    const level2 = this.ROLE_HIERARCHY[this.normalizeRole(role2)];

    if (level1 < level2) return -1;
    if (level1 > level2) return 1;
    return 0;
  },

  /**
   * Check if role1 has equal or higher authority than role2
   * 
   * @param {string} role1 - Role to check
   * @param {string} role2 - Role to compare against
   * @returns {boolean} True if role1 >= role2 in hierarchy
   */
  hasEqualOrHigherAuthority(role1, role2) {
    return this.compareRoles(role1, role2) >= 0;
  },

  /**
   * Check if role is a specific role (case-insensitive)
   * 
   * @param {string} role - Role to check
   * @param {string} targetRole - Role to compare against
   * @returns {boolean} True if roles match
   */
  isRole(role, targetRole) {
    try {
      return this.normalizeRole(role) === this.normalizeRole(targetRole);
    } catch (err) {
      return false;
    }
  },

  /**
   * Check if role is one of multiple roles
   * 
   * @param {string} role - Role to check
   * @param {string[]} targetRoles - Array of roles to check against
   * @returns {boolean} True if role matches any target role
   */
  isAnyRole(role, targetRoles) {
    if (!Array.isArray(targetRoles)) {
      throw new Error('targetRoles must be an array');
    }

    try {
      const normalized = this.normalizeRole(role);
      return targetRoles.some(target => {
        try {
          return this.normalizeRole(target) === normalized;
        } catch (err) {
          return false;
        }
      });
    } catch (err) {
      return false;
    }
  },

  /**
   * Get role display name
   * 
   * @param {string} role - Role to get display name for
   * @returns {string} Capitalized role name
   */
  getDisplayName(role) {
    const normalized = this.normalizeRole(role);
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  },

  /**
   * Get role description
   * 
   * @param {string} role - Role to get description for
   * @returns {string} Role description
   */
  getDescription(role) {
    const normalized = this.normalizeRole(role);

    const descriptions = {
      student: 'Can take assessments, practice, and view own progress',
      educator: 'Can view student reports, assign scenarios, and manage classes',
      admin: 'Has full system access',
      guardian: 'Can view child\'s progress (read-only)',
      system: 'System-level operations (background jobs, automated tasks)',
    };

    return descriptions[normalized] || 'Unknown role';
  },

};

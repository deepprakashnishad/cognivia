/**
 * PolicyEvaluator.js
 * 
 * CENTRALIZED POLICY AUTHORITY
 * This service makes ALL permission decisions for the system.
 * 
 * RESPONSIBILITIES:
 * - Decide what actions are allowed based on:
 *   - role
 *   - mode (practice, exam, etc.)
 *   - context (submission, report, hint, etc.)
 *   - ownership (own data vs others' data)
 * - Expose semantic permission checks (not role checks)
 * - Return structured decisions with audit reasons
 * 
 * RULES:
 * ✅ Controllers call PolicyEvaluator, never RoleService directly
 * ✅ PolicyEvaluator may internally use RoleService
 * ❌ No AI logic here
 * ❌ No DB writes here
 * ❌ No HTTP/request coupling
 * 
 * ✅ This service answers ONLY: "Is this action allowed in this context?"
 * 
 * ARCHITECTURAL COMPLIANCE:
 * - NO `if (user.role === ...)` outside this layer
 * - Controllers pass context objects
 * - Services remain reusable and testable
 * - Policies are auditable and explicit
 */

const RoleService = require('./RoleService');

module.exports = {

  /**
   * ASSESSMENT MODES
   */
  MODES: {
    PRACTICE: 'practice',
    EXAM: 'exam',
    GUIDED: 'guided',
    REVIEW: 'review',
  },

  /**
   * Can user submit an answer?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @param {string} context.mode - Assessment mode (practice, exam, etc.)
   * @param {string} context.userId - User's ID
   * @param {string} [context.assessmentOwnerId] - Owner of the assessment (for ownership check)
   * @param {boolean} [context.assessmentSubmitted] - Whether assessment is already submitted
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canSubmitAnswer(context) {
    const { role, mode, userId, assessmentOwnerId, assessmentSubmitted } = context;

    // System can always submit
    if (RoleService.isRole(role, RoleService.ROLES.SYSTEM)) {
      return { allowed: true, reason: 'System role has unrestricted access' };
    }

    // Admin can submit on behalf of users (e.g., data correction)
    if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
      return { allowed: true, reason: 'Admin role can submit answers' };
    }

    // Only students can submit answers
    if (!RoleService.isRole(role, RoleService.ROLES.STUDENT)) {
      return { 
        allowed: false, 
        reason: `Role '${role}' cannot submit answers. Only students can submit.` 
      };
    }

    // Check ownership - students can only submit their own answers
    if (assessmentOwnerId && userId !== assessmentOwnerId) {
      return { 
        allowed: false, 
        reason: 'Students can only submit their own answers' 
      };
    }

    // Check if already submitted (in exam mode, no resubmission)
    if (mode === this.MODES.EXAM && assessmentSubmitted) {
      return { 
        allowed: false, 
        reason: 'Cannot resubmit answers in exam mode' 
      };
    }

    return { allowed: true, reason: 'Student can submit answer in this context' };
  },

  /**
   * Can user view a report?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @param {string} context.userId - User's ID
   * @param {string} context.reportOwnerId - Owner of the report
   * @param {string} [context.reportType] - Type of report (student, class, system)
   * @param {string[]} [context.guardianChildIds] - Child IDs for guardian (if applicable)
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canViewReport(context) {
    const { role, userId, reportOwnerId, reportType, guardianChildIds } = context;

    // System can always view
    if (RoleService.isRole(role, RoleService.ROLES.SYSTEM)) {
      return { allowed: true, reason: 'System role has unrestricted access' };
    }

    // Admin can view all reports
    if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
      return { allowed: true, reason: 'Admin role can view all reports' };
    }

    // Educators can view student/class reports (ownership checked elsewhere)
    if (RoleService.isRole(role, RoleService.ROLES.EDUCATOR)) {
      if (reportType === 'system') {
        return { 
          allowed: false, 
          reason: 'Educators cannot view system-level reports' 
        };
      }
      return { allowed: true, reason: 'Educator can view student/class reports' };
    }

    // Guardians can view their children's reports
    if (RoleService.isRole(role, RoleService.ROLES.GUARDIAN)) {
      if (guardianChildIds && guardianChildIds.includes(reportOwnerId)) {
        return { allowed: true, reason: 'Guardian can view child\'s report' };
      }
      return { 
        allowed: false, 
        reason: 'Guardians can only view their children\'s reports' 
      };
    }

    // Students can view their own reports
    if (RoleService.isRole(role, RoleService.ROLES.STUDENT)) {
      if (userId === reportOwnerId) {
        return { allowed: true, reason: 'Student can view own report' };
      }
      return { 
        allowed: false, 
        reason: 'Students can only view their own reports' 
      };
    }

    return { allowed: false, reason: 'No permission to view this report' };
  },

  /**
   * Can user access hints?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @param {string} context.mode - Assessment mode
   * @param {boolean} [context.hintsEnabled] - System-wide hint setting
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canAccessHints(context) {
    const { role, mode, hintsEnabled = true } = context;

    // System can always access
    if (RoleService.isRole(role, RoleService.ROLES.SYSTEM)) {
      return { allowed: true, reason: 'System role has unrestricted access' };
    }

    // Admin can access hints
    if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
      return { allowed: true, reason: 'Admin role can access hints' };
    }

    // Hints disabled globally
    if (!hintsEnabled) {
      return { allowed: false, reason: 'Hints are disabled system-wide' };
    }

    // No hints in exam mode
    if (mode === this.MODES.EXAM) {
      return { allowed: false, reason: 'Hints not available in exam mode' };
    }

    // Students can access hints in practice/guided modes
    if (RoleService.isRole(role, RoleService.ROLES.STUDENT)) {
      if (mode === this.MODES.PRACTICE || mode === this.MODES.GUIDED) {
        return { allowed: true, reason: 'Hints available in practice/guided mode' };
      }
      return { allowed: false, reason: `Hints not available in ${mode} mode` };
    }

    // Educators can access hints for preview
    if (RoleService.isRole(role, RoleService.ROLES.EDUCATOR)) {
      return { allowed: true, reason: 'Educator can access hints for preview' };
    }

    return { allowed: false, reason: 'No permission to access hints' };
  },

  /**
   * Can user trigger AI discussion?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @param {string} context.mode - Assessment mode
   * @param {string} context.userId - User's ID
   * @param {string} [context.assessmentOwnerId] - Owner of the assessment
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canTriggerAIDiscussion(context) {
    const { role, mode, userId, assessmentOwnerId } = context;

    // System can always trigger
    if (RoleService.isRole(role, RoleService.ROLES.SYSTEM)) {
      return { allowed: true, reason: 'System role has unrestricted access' };
    }

    // Admin can trigger AI discussions
    if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
      return { allowed: true, reason: 'Admin role can trigger AI discussions' };
    }

    // No AI discussions in exam mode
    if (mode === this.MODES.EXAM) {
      return { allowed: false, reason: 'AI discussions not available in exam mode' };
    }

    // Students can trigger AI discussions in practice/guided modes (own work only)
    if (RoleService.isRole(role, RoleService.ROLES.STUDENT)) {
      if (assessmentOwnerId && userId !== assessmentOwnerId) {
        return { 
          allowed: false, 
          reason: 'Students can only trigger AI discussions for their own work' 
        };
      }

      if (mode === this.MODES.PRACTICE || mode === this.MODES.GUIDED) {
        return { allowed: true, reason: 'AI discussions available in practice/guided mode' };
      }

      return { allowed: false, reason: `AI discussions not available in ${mode} mode` };
    }

    // Educators can trigger AI discussions for demonstration
    if (RoleService.isRole(role, RoleService.ROLES.EDUCATOR)) {
      return { allowed: true, reason: 'Educator can trigger AI discussions for demonstration' };
    }

    return { allowed: false, reason: 'No permission to trigger AI discussions' };
  },

  /**
   * Can user access profiling data?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @param {string} context.userId - User's ID
   * @param {string} context.profileOwnerId - Owner of the profile
   * @param {string[]} [context.educatorStudentIds] - Student IDs for educator (if applicable)
   * @param {string[]} [context.guardianChildIds] - Child IDs for guardian (if applicable)
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canAccessProfilingData(context) {
    const { role, userId, profileOwnerId, educatorStudentIds, guardianChildIds } = context;

    // System can always access
    if (RoleService.isRole(role, RoleService.ROLES.SYSTEM)) {
      return { allowed: true, reason: 'System role has unrestricted access' };
    }

    // Admin can access all profiling data
    if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
      return { allowed: true, reason: 'Admin role can access all profiling data' };
    }

    // Educators can access their students' profiling data
    if (RoleService.isRole(role, RoleService.ROLES.EDUCATOR)) {
      if (educatorStudentIds && educatorStudentIds.includes(profileOwnerId)) {
        return { allowed: true, reason: 'Educator can access student\'s profiling data' };
      }
      return { 
        allowed: false, 
        reason: 'Educators can only access their students\' profiling data' 
      };
    }

    // Guardians can access their children's profiling data
    if (RoleService.isRole(role, RoleService.ROLES.GUARDIAN)) {
      if (guardianChildIds && guardianChildIds.includes(profileOwnerId)) {
        return { allowed: true, reason: 'Guardian can access child\'s profiling data' };
      }
      return { 
        allowed: false, 
        reason: 'Guardians can only access their children\'s profiling data' 
      };
    }

    // Students CANNOT access their own raw profiling data (constitutional principle)
    if (RoleService.isRole(role, RoleService.ROLES.STUDENT)) {
      return { 
        allowed: false, 
        reason: 'Students cannot access raw profiling data (constitutional protection)' 
      };
    }

    return { allowed: false, reason: 'No permission to access profiling data' };
  },

  /**
   * Can user manage classes?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @param {string} context.userId - User's ID
   * @param {string} [context.classOwnerId] - Owner/creator of the class
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canManageClasses(context) {
    const { role, userId, classOwnerId } = context;

    // System can always manage
    if (RoleService.isRole(role, RoleService.ROLES.SYSTEM)) {
      return { allowed: true, reason: 'System role has unrestricted access' };
    }

    // Admin can manage all classes
    if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
      return { allowed: true, reason: 'Admin role can manage all classes' };
    }

    // Educators can manage their own classes
    if (RoleService.isRole(role, RoleService.ROLES.EDUCATOR)) {
      if (classOwnerId && userId !== classOwnerId) {
        return { 
          allowed: false, 
          reason: 'Educators can only manage their own classes' 
        };
      }
      return { allowed: true, reason: 'Educator can manage their classes' };
    }

    return { allowed: false, reason: 'No permission to manage classes' };
  },

  /**
   * Can user assign scenarios?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canAssignScenarios(context) {
    const { role } = context;

    // System can always assign
    if (RoleService.isRole(role, RoleService.ROLES.SYSTEM)) {
      return { allowed: true, reason: 'System role has unrestricted access' };
    }

    // Admin can assign scenarios
    if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
      return { allowed: true, reason: 'Admin role can assign scenarios' };
    }

    // Educators can assign scenarios
    if (RoleService.isRole(role, RoleService.ROLES.EDUCATOR)) {
      return { allowed: true, reason: 'Educator can assign scenarios' };
    }

    return { allowed: false, reason: 'Only educators and admins can assign scenarios' };
  },

  /**
   * Can user modify system settings?
   * 
   * @param {Object} context - Decision context
   * @param {string} context.role - User's role
   * @returns {Object} { allowed: boolean, reason: string }
   */
  canModifySystemSettings(context) {
    const { role } = context;

    // Only system and admin
    if (RoleService.isAnyRole(role, [RoleService.ROLES.SYSTEM, RoleService.ROLES.ADMIN])) {
      return { allowed: true, reason: `${role} role can modify system settings` };
    }

    return { allowed: false, reason: 'Only system and admin roles can modify settings' };
  },

};

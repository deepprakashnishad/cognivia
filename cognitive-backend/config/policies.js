/**
 * Policy Mappings
 * (sails.config.policies)
 *
 * Policies are simple functions which run **before** your actions.
 *
 * For more information on configuring policies, check out:
 * https://sailsjs.com/docs/concepts/policies
 */

module.exports.policies = {

  /***************************************************************************
  *                                                                          *
  * Default policy for all controllers and actions, unless overridden.       *
  * (`true` allows public access)                                            *
  *                                                                          *
  ***************************************************************************/

  // '*': 'isAuthenticated', // Commented out to allow controller-level control

  // Student Controller - All actions require authentication
  StudentController: {
    '*': 'isAuthenticated'
  },

  // Auth Controller - Some actions are public, others protected
  AuthController: {
    '*': true, // Public by default
  },

  // Question Controller - Protected except public read endpoints
  QuestionController: {
    '*': 'isAuthenticated',
    listQuestions: true,
    getQuestion: true,
  },

  // Topic Controller - Use optionalAuth for GET endpoints, isAuthenticated for write operations
  TopicController: {
    list: 'optionalAuth',
    getByGrade: 'optionalAuth',
    findOne: 'optionalAuth',
    getStats: 'optionalAuth',
    getSkillMatrix: 'optionalAuth',
    getSkillMatrixByGrade: 'optionalAuth',
    getPrerequisites: 'optionalAuth',
    create: 'isAuthenticated',
    update: 'isAuthenticated',
    delete: 'isAuthenticated',
    createSkillMatrix: 'isAuthenticated',
    updateSkillMatrix: 'isAuthenticated',
    deleteSkillMatrix: 'isAuthenticated',
  },

};

/**
 * Route Mappings
 * (sails.config.routes)
 *
 * Your routes tell Sails what to do each time it receives a request.
 *
 * For more information on configuring custom routes, check out:
 * https://sailsjs.com/anatomy/config/routes-js
 */

module.exports.routes = {

  /***************************************************************************
  *                                                                          *
  * Make the view located at `views/homepage.ejs` your home page.            *
  *                                                                          *
  * (Alternatively, remove this and add an `index.html` file in your         *
  * `assets` directory)                                                      *
  *                                                                          *
  ***************************************************************************/

  '/': { view: 'pages/homepage' },


  /***************************************************************************
  *                                                                          *
  * More custom routes here...                                               *
  * (See https://sailsjs.com/config/routes for examples.)                    *
  *                                                                          *
  * If a request to a URL doesn't match any of the routes in this file, it   *
  * is matched against "shadow routes" (e.g. blueprint routes).  If it does  *
  * not match any of those, it is matched against static assets.             *
  *                                                                          *
  ***************************************************************************/

  //  ╔═╗╦ ╦╔╦╗╦ ╦╔═╗╔╗╔╔╦╗╦╔═╗╔═╗╔╦╗╦╔═╗╔╗╔
  //  ╠═╣║ ║ ║ ╠═╣║╣ ║║║ ║ ║║  ╠═╣ ║ ║║ ║║║║
  //  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝╝╚╝ ╩ ╩╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝
  
  // Signup routes (public - no authentication required)
  'POST /api/auth/signup/email': 'AuthController.signupEmail',
  'POST /api/auth/signup/phone': 'AuthController.signupPhone',
  'POST /api/auth/signup/oauth': 'AuthController.signupOAuth',
  
  // Login routes (public - no authentication required)
  'POST /api/auth/login/email': 'AuthController.loginEmail',
  'POST /api/auth/login/phone/request-otp': 'AuthController.requestPhoneOTP',
  'POST /api/auth/login/phone/verify-otp': 'AuthController.verifyPhoneOTP',
  'POST /api/auth/login/oauth': 'AuthController.loginOAuth',
  
  // Protected routes (require authentication)
  'GET /api/auth/me': { action: 'auth/me', policies: ['isAuthenticated'] },
  'POST /api/auth/logout': { action: 'auth/logout', policies: ['isAuthenticated'] },

  //  ╔═╗╔╦╗╦ ╦╔╦╗╔═╗╔╗╔╔╦╗  ╔═╗╦═╗╔═╗╔═╗╦╦  ╔═╗
  //  ╚═╗ ║ ║ ║ ║║║╣ ║║║ ║   ╠═╝╠╦╝║ ║╠╣ ║║  ║╣ 
  //  ╚═╝ ╩ ╚═╝═╩╝╚═╝╝╚╝ ╩   ╩  ╩╚═╚═╝╚  ╩╩═╝╚═╝

  // Student profile management (protected - requires authentication)
  'GET /api/student/profile': { controller: 'StudentController', action: 'getProfile', policies: ['isAuthenticated'] },
  'POST /api/student/profile': { controller: 'StudentController', action: 'createProfile', policies: ['isAuthenticated'] },
  'PUT /api/student/profile': { controller: 'StudentController', action: 'updateProfile', policies: ['isAuthenticated'] },
  'PATCH /api/student/profile/status': { controller: 'StudentController', action: 'updateStatus', policies: ['isAuthenticated'] },

  // Student management (admin/educator only)
  'GET /api/students': { controller: 'StudentController', action: 'list', policies: ['isAuthenticated'] },
  'POST /api/students': { controller: 'StudentController', action: 'create', policies: ['isAuthenticated'] },
  'GET /api/students/filters/grades': { controller: 'StudentController', action: 'getAvailableGrades', policies: ['isAuthenticated'] },
  'GET /api/students/filters/schools': { controller: 'StudentController', action: 'getAvailableSchools', policies: ['isAuthenticated'] },
  'GET /api/students/:id': { controller: 'StudentController', action: 'findOne', policies: ['isAuthenticated'] },
  'PUT /api/students/:id': { controller: 'StudentController', action: 'update', policies: ['isAuthenticated'] },
  'DELETE /api/students/:id': { controller: 'StudentController', action: 'softDelete', policies: ['isAuthenticated'] },
  'POST /api/students/:id/reset-password': { controller: 'StudentController', action: 'resetPassword', policies: ['isAuthenticated'] },
  'GET /api/students/:studentId/learning-paths': { controller: 'StudentController', action: 'getLearningPaths', policies: ['isAuthenticated'] },
  'POST /api/students/:studentId/learning-paths': { controller: 'StudentController', action: 'assignLearningPath', policies: ['isAuthenticated'] },
  'DELETE /api/students/:studentId/learning-paths/:assignmentId': { controller: 'StudentController', action: 'removeLearningPath', policies: ['isAuthenticated'] },

  //  ╔═╗╦ ╦╔═╗╔═╗╔╦╗╦╔═╗╔╗╔  ╔╦╗╔═╗╔╗╔╔═╗╔═╗╔═╗╔╦╗╔═╗╔╗╔╔╦╗
  //  ║═╬╗║ ║║╣ ╚═╗ ║ ║║ ║║║║  ║║║╠═╣║║║╠═╣║ ╦║╣ ║║║║╣ ║║║ ║ 
  //  ╚═╝╚╚═╝╚═╝╚═╝ ╩ ╩╚═╝╝╚╝  ╩ ╩╩ ╩╝╚╝╩ ╩╚═╝╚═╝╩ ╩╚═╝╝╚╝ ╩ 

  // Question generation (protected - all authenticated users)
  'POST /api/question/generate': { controller: 'QuestionController', action: 'generateQuestion', policies: ['isAuthenticated'] },
  'POST /api/question/generate-simple': { controller: 'QuestionController', action: 'generateQuestionSimple', policies: ['isAuthenticated'] },

  // Question manual creation (protected - educators and admins only)
  'POST /api/question/create': { controller: 'QuestionController', action: 'createQuestion', policies: ['isAuthenticated'] },

  // Question lifecycle management (protected - educators and admins only)
  'POST /api/question/:id/activate': { controller: 'QuestionController', action: 'activateQuestion', policies: ['isAuthenticated'] },
  'POST /api/question/:id/deactivate': { controller: 'QuestionController', action: 'deactivateQuestion', policies: ['isAuthenticated'] },
  'PUT /api/question/:id': { controller: 'QuestionController', action: 'updateQuestion', policies: ['isAuthenticated'] },
  'DELETE /api/question/:id': { controller: 'QuestionController', action: 'deleteQuestion', policies: ['isAuthenticated'] },

  // Answer submission (protected - all authenticated users)
  'POST /api/question/:id/attempt': { controller: 'QuestionController', action: 'submitAnswer', policies: ['isAuthenticated'] },

  // Answer processing (protected - student who submitted, educators, admins)
  'POST /api/question/process-answer/:answerSnapshotId': { controller: 'QuestionController', action: 'processAnswer', policies: ['isAuthenticated'] },

  // Question retrieval (protected - all authenticated users with visibility rules)
  'GET /api/question/:id': { controller: 'QuestionController', action: 'getQuestion', policies: ['isAuthenticated'] },
  'GET /api/questions': { controller: 'QuestionController', action: 'listQuestions' }, // Public - shows public questions, or all if authenticated

  //  ╔╦╗╔═╗╔═╗╦╔═╗  ╔╦╗╔═╗╔╗╔╔═╗╔═╗╔═╗╔╦╗╔═╗╔╗╔╔╦╗
  //   ║ ║ ║╠═╝║║     ║║║╠═╣║║║╠═╣║ ╦║╣ ║║║║╣ ║║║ ║ 
  //   ╩ ╚═╝╩  ╩╚═╝  ╩ ╩╩ ╩╝╚╝╩ ╩╚═╝╚═╝╩ ╩╚═╝╝╚╝ ╩ 

  // Topic listing and retrieval (public with optional auth - admins see inactive items)
  'GET /api/topics': { controller: 'TopicController', action: 'list', policies: ['optionalAuth'] },
  'GET /api/topics/grade/:grade': { controller: 'TopicController', action: 'getByGrade', policies: ['optionalAuth'] },
  
  // Skill matrix retrieval (public with optional auth - admins see inactive items)
  // NOTE: These must come BEFORE /api/topics/:idOrSlug to avoid route matching conflicts
  'GET /api/topics/:id/skills': { controller: 'TopicController', action: 'getSkillMatrix', policies: ['optionalAuth'] },
  'GET /api/topics/:id/skills/:grade': { controller: 'TopicController', action: 'getSkillMatrixByGrade', policies: ['optionalAuth'] },
  'GET /api/topics/:id/skills/:grade/prerequisites': { controller: 'TopicController', action: 'getPrerequisites', policies: ['optionalAuth'] },
  
  'GET /api/topics/:id/stats': { controller: 'TopicController', action: 'getStats', policies: ['optionalAuth'] },
  'GET /api/topics/:idOrSlug': { controller: 'TopicController', action: 'findOne', policies: ['optionalAuth'] },

  // Topic management (protected - admin only, TODO: add admin policy)
  'POST /api/topics': { controller: 'TopicController', action: 'create', policies: ['isAuthenticated'] },
  'PUT /api/topics/:id': { controller: 'TopicController', action: 'update', policies: ['isAuthenticated'] },
  'DELETE /api/topics/:id': { controller: 'TopicController', action: 'delete', policies: ['isAuthenticated'] },

  // Skill matrix management (protected - admin only, TODO: add admin policy)
  'POST /api/topics/:id/skills': { controller: 'TopicController', action: 'createSkillMatrix', policies: ['isAuthenticated'] },
  'PUT /api/topics/:id/skills/:grade': { controller: 'TopicController', action: 'updateSkillMatrix', policies: ['isAuthenticated'] },
  'DELETE /api/topics/:id/skills/:grade': { controller: 'TopicController', action: 'deleteSkillMatrix', policies: ['isAuthenticated'] },

  //  ╔═╗╦ ╦╔╗   ╔╦╗╔═╗╔═╗╦╔═╗  ╔╦╗╔═╗╔╗╔╔═╗╔═╗╔═╗╔╦╗╔═╗╔╗╔╔╦╗
  //  ╚═╗║ ║╠╩╗───║ ║ ║╠═╝║║     ║║║╠═╣║║║╠═╣║ ╦║╣ ║║║║╣ ║║║ ║ 
  //  ╚═╝╚═╝╚═╝   ╩ ╚═╝╩  ╩╚═╝  ╩ ╩╩ ╩╝╚╝╩ ╩╚═╝╚═╝╩ ╩╚═╝╝╚╝ ╩ 

  // Sub-topic listing and retrieval (public with optional auth - admins see inactive items)
  'GET /api/sub-topics': { controller: 'SubTopicController', action: 'list', policies: ['optionalAuth'] },
  'GET /api/topics/:topicId/sub-topics': { controller: 'SubTopicController', action: 'getByTopic', policies: ['optionalAuth'] },
  'POST /api/sub-topics/by-slugs': { controller: 'SubTopicController', action: 'getBySlugs', policies: ['optionalAuth'] },
  'GET /api/sub-topics/:idOrSlug': { controller: 'SubTopicController', action: 'findOne', policies: ['optionalAuth'] },
  'GET /api/sub-topics/:id/prerequisites': { controller: 'SubTopicController', action: 'getPrerequisites', policies: ['optionalAuth'] },
  
  // Sub-topic management (protected - admin only, TODO: add admin policy)
  'POST /api/sub-topics': { controller: 'SubTopicController', action: 'create', policies: ['isAuthenticated'] },
  'PUT /api/sub-topics/:id': { controller: 'SubTopicController', action: 'update', policies: ['isAuthenticated'] },
  'DELETE /api/sub-topics/:id': { controller: 'SubTopicController', action: 'delete', policies: ['isAuthenticated'] },

  //  ╦  ╔═╗╔═╗╦═╗╔╗╔╦╔╗╔╔═╗  ╔═╗╔═╗╔╦╗╦ ╦
  //  ║  ║╣ ╠═╣╠╦╝║║║║║║║║ ╦  ╠═╝╠═╣ ║ ╠═╣
  //  ╩═╝╚═╝╩ ╩╩╚═╝╚╝╩╝╚╝╚═╝  ╩  ╩ ╩ ╩ ╩ ╩

  // Learning path CRUD (protected - authenticated users, admin for write operations)
  'GET /api/learning-path': { controller: 'LearningPathController', action: 'list', policies: ['isAuthenticated'] },
  'GET /api/learning-path/default': { controller: 'LearningPathController', action: 'getDefaultPath', policies: ['isAuthenticated'] },
  'GET /api/learning-path/:id': { controller: 'LearningPathController', action: 'findOne', policies: ['isAuthenticated'] },
  'POST /api/learning-path/create': { controller: 'LearningPathController', action: 'createPath', policies: ['isAuthenticated'] },
  'POST /api/learning-path/assign': { controller: 'LearningPathController', action: 'assignPath', policies: ['isAuthenticated'] },
  'PUT /api/learning-path/:id': { controller: 'LearningPathController', action: 'update', policies: ['isAuthenticated'] },
  'DELETE /api/learning-path/:id': { controller: 'LearningPathController', action: 'destroy', policies: ['isAuthenticated'] },

  // Learning path topic management (protected - authenticated users)
  'GET /api/learning-path/:pathId/topics': { controller: 'LearningPathController', action: 'getPathTopics', policies: ['isAuthenticated'] },
  'PUT /api/learning-path/:pathId/topics/order': { controller: 'LearningPathController', action: 'updateTopicOrder', policies: ['isAuthenticated'] },

  //  ╔╦╗╔═╗╔═╗  ╔╦╗╔═╗╔╗╔╔═╗╔═╗╔═╗╔╦╗╔═╗╔╗╔╔╦╗
  //   ║ ╠═╣║ ╦  ║║║╠═╣║║║╠═╣║ ╦║╣ ║║║║╣ ║║║ ║ 
  //   ╩ ╩ ╩╚═╝  ╩ ╩╩ ╩╝╚╝╩ ╩╚═╝╚═╝╩ ╩╚═╝╝╚╝ ╩ 

  // Tag management (protected - authenticated users)
  'POST /api/tags': { controller: 'TagController', action: 'create', policies: ['isAuthenticated'] },
  'GET /api/tags/search': { controller: 'TagController', action: 'search', policies: ['isAuthenticated'] },
  'GET /api/tags/category/:category': { controller: 'TagController', action: 'getByCategory', policies: ['isAuthenticated'] },
  'GET /api/tags/stats': { controller: 'TagController', action: 'stats', policies: ['isAuthenticated'] },
  'POST /api/tags/:id/increment': { controller: 'TagController', action: 'incrementUsage', policies: ['isAuthenticated'] },
  'DELETE /api/tags/:id': { controller: 'TagController', action: 'destroy', policies: ['isAuthenticated'] },

  //  ╦═╗╔═╗╔═╗╔═╗╦═╗╔╦╗╦╔╗╔╔═╗
  //  ╠╦╝║╣ ╠═╝║ ║╠╦╝ ║ ║║║║║ ╦
  //  ╩╚═╚═╝╩  ╚═╝╩╚═ ╩ ╩╝╚╝╚═╝

  // Student reporting endpoints (protected - authenticated users)
  'GET /api/report/skill/:id': { controller: 'StudentReportController', action: 'getSkillReport', policies: ['isAuthenticated'] },
  'GET /api/report/topic/:studentId/:topicId': { controller: 'StudentReportController', action: 'getTopicReport', policies: ['isAuthenticated'] },
  'GET /api/report/student/:studentId': { controller: 'StudentReportController', action: 'getStudentReport', policies: ['isAuthenticated'] },

  //  ╔═╗╦ ╦╦═╗╦═╗╦╔═╗╦ ╦╦  ╦ ╦╔╦╗  ╔═╗╔═╗╔╗╔╔═╗╦═╗╔═╗╔╦╗╦╔═╗╔╗╔
  //  ║  ║ ║╠╦╝╠╦╝║║  ║ ║║  ║ ║║║║  ║ ╦║╣ ║║║║╣ ╠╦╝╠═╣ ║ ║║ ║║║║
  //  ╚═╝╚═╝╩╚═╩╚═╩╚═╝╚═╝╩═╝╚═╝╩ ╩  ╚═╝╚═╝╝╚╝╚═╝╩╚═╩ ╩ ╩ ╩╚═╝╝╚╝

  // AI Curriculum generation endpoints (protected - admin only)
  // TODO: Add isAdmin policy once role system is implemented
  'POST /api/admin/curriculum/generate': { controller: 'admin/GenerateCurriculumController', action: 'generate', policies: ['isAuthenticated'] },
  'POST /api/admin/curriculum/regenerate': { controller: 'admin/GenerateCurriculumController', action: 'regenerate', policies: ['isAuthenticated'] },
  'GET /api/admin/curriculum/status/:topicSlug': { controller: 'admin/GenerateCurriculumController', action: 'status', policies: ['isAuthenticated'] },

};

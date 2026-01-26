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
  'GET /api/auth/me': { action: 'auth/me', policy: 'isAuthenticated' },
  'POST /api/auth/logout': { action: 'auth/logout', policy: 'isAuthenticated' },

  //  ╔═╗╔╦╗╦ ╦╔╦╗╔═╗╔╗╔╔╦╗  ╔═╗╦═╗╔═╗╔═╗╦╦  ╔═╗
  //  ╚═╗ ║ ║ ║ ║║║╣ ║║║ ║   ╠═╝╠╦╝║ ║╠╣ ║║  ║╣ 
  //  ╚═╝ ╩ ╚═╝═╩╝╚═╝╝╚╝ ╩   ╩  ╩╚═╚═╝╚  ╩╩═╝╚═╝

  // Student profile management (protected - requires authentication)
  'GET /api/student/profile': { controller: 'StudentController', action: 'getProfile', policy: 'isAuthenticated' },
  'POST /api/student/profile': { controller: 'StudentController', action: 'createProfile', policy: 'isAuthenticated' },
  'PUT /api/student/profile': { controller: 'StudentController', action: 'updateProfile', policy: 'isAuthenticated' },
  'PATCH /api/student/profile/status': { controller: 'StudentController', action: 'updateStatus', policy: 'isAuthenticated' },

  //  ╔═╗╦ ╦╔═╗╔═╗╔╦╗╦╔═╗╔╗╔  ╔╦╗╔═╗╔╗╔╔═╗╔═╗╔═╗╔╦╗╔═╗╔╗╔╔╦╗
  //  ║═╬╗║ ║║╣ ╚═╗ ║ ║║ ║║║║  ║║║╠═╣║║║╠═╣║ ╦║╣ ║║║║╣ ║║║ ║ 
  //  ╚═╝╚╚═╝╚═╝╚═╝ ╩ ╩╚═╝╝╚╝  ╩ ╩╩ ╩╝╚╝╩ ╩╚═╝╚═╝╩ ╩╚═╝╝╚╝ ╩ 

  // Question generation (protected - all authenticated users)
  'POST /api/question/generate': { controller: 'QuestionController', action: 'generateQuestion', policy: 'isAuthenticated' },

  // Question manual creation (protected - educators and admins only)
  'POST /api/question/create': { controller: 'QuestionController', action: 'createQuestion', policy: 'isAuthenticated' },

  // Question lifecycle management (protected - educators and admins only)
  'POST /api/question/:id/activate': { controller: 'QuestionController', action: 'activateQuestion', policy: 'isAuthenticated' },
  'POST /api/question/:id/deactivate': { controller: 'QuestionController', action: 'deactivateQuestion', policy: 'isAuthenticated' },
  'PUT /api/question/:id': { controller: 'QuestionController', action: 'updateQuestion', policy: 'isAuthenticated' },
  'DELETE /api/question/:id': { controller: 'QuestionController', action: 'deleteQuestion', policy: 'isAuthenticated' },

  // Question retrieval (protected - all authenticated users with visibility rules)
  'GET /api/question/:id': { controller: 'QuestionController', action: 'getQuestion', policy: 'isAuthenticated' },
  'GET /api/questions': { controller: 'QuestionController', action: 'listQuestions', policy: 'isAuthenticated' },

};

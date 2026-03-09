/**
 * Routes to Add for SubTopic Management
 * 
 * Add these routes to config/routes.js in the appropriate sections
 */

// ===================================================================
// SUB-TOPIC ROUTES
// ===================================================================
// Add these after the Topic routes section

// ----- Public/Optional Auth Routes -----
// (Can be accessed by anyone, but may return filtered results for non-admin)

// List all sub-topics with filters
'GET /api/sub-topics': { 
  controller: 'SubTopicController', 
  action: 'list', 
  policies: ['optionalAuth'] 
},

// Get all sub-topics for a specific topic
'GET /api/topics/:topicId/sub-topics': { 
  controller: 'SubTopicController', 
  action: 'getByTopic', 
  policies: ['optionalAuth'] 
},

// Bulk fetch sub-topics by slugs (used by frontend to get full details)
'POST /api/sub-topics/by-slugs': { 
  controller: 'SubTopicController', 
  action: 'getBySlugs', 
  policies: ['optionalAuth'] 
},

// Get a single sub-topic by ID or slug
'GET /api/sub-topics/:idOrSlug': { 
  controller: 'SubTopicController', 
  action: 'findOne', 
  policies: ['optionalAuth'] 
},

// Get prerequisites for a sub-topic
'GET /api/sub-topics/:id/prerequisites': { 
  controller: 'SubTopicController', 
  action: 'getPrerequisites', 
  policies: ['optionalAuth'] 
},

// ----- Admin Routes -----
// (Require authentication - only admins can create/update/delete)

// Create a new sub-topic
'POST /api/sub-topics': { 
  controller: 'SubTopicController', 
  action: 'create', 
  policies: ['isAuthenticated'] 
},

// Update a sub-topic
'PUT /api/sub-topics/:id': { 
  controller: 'SubTopicController', 
  action: 'update', 
  policies: ['isAuthenticated'] 
},

// Delete (soft delete) a sub-topic
'DELETE /api/sub-topics/:id': { 
  controller: 'SubTopicController', 
  action: 'delete', 
  policies: ['isAuthenticated'] 
},


// ===================================================================
// EXAMPLE: How routes.js should look after adding SubTopic routes
// ===================================================================

/*

module.exports.routes = {

  // ... existing routes ...

  //  ╔╦╗╔═╗╔═╗╦╔═╗  ╦═╗╔═╗╦ ╦╔╦╗╔═╗╔═╗
  //   ║ ║ ║╠═╝║║    ╠╦╝║ ║║ ║ ║ ║╣ ╚═╗
  //   ╩ ╚═╝╩  ╩╚═╝  ╩╚═╚═╝╚═╝ ╩ ╚═╝╚═╝

  // Public topic routes
  'GET /api/topics': { controller: 'TopicController', action: 'list', policies: ['optionalAuth'] },
  'GET /api/topics/grade/:grade': { controller: 'TopicController', action: 'getByGrade', policies: ['optionalAuth'] },
  'GET /api/topics/:idOrSlug': { controller: 'TopicController', action: 'findOne', policies: ['optionalAuth'] },
  'GET /api/topics/:id/stats': { controller: 'TopicController', action: 'getStats', policies: ['optionalAuth'] },

  // Skill matrix routes (read)
  'GET /api/topics/:id/skills': { controller: 'TopicController', action: 'getSkillMatrix', policies: ['optionalAuth'] },
  'GET /api/topics/:id/skills/:grade': { controller: 'TopicController', action: 'getSkillMatrixByGrade', policies: ['optionalAuth'] },
  'GET /api/topics/:id/skills/:grade/prerequisites': { controller: 'TopicController', action: 'getPrerequisites', policies: ['optionalAuth'] },

  // Admin topic routes (write)
  'POST /api/topics': { controller: 'TopicController', action: 'create', policies: ['isAuthenticated'] },
  'PUT /api/topics/:id': { controller: 'TopicController', action: 'update', policies: ['isAuthenticated'] },
  'DELETE /api/topics/:id': { controller: 'TopicController', action: 'delete', policies: ['isAuthenticated'] },

  // Admin skill matrix routes (write)
  'POST /api/topics/:id/skills': { controller: 'TopicController', action: 'createSkillMatrix', policies: ['isAuthenticated'] },
  'PUT /api/topics/:id/skills/:grade': { controller: 'TopicController', action: 'updateSkillMatrix', policies: ['isAuthenticated'] },
  'DELETE /api/topics/:id/skills/:grade': { controller: 'TopicController', action: 'deleteSkillMatrix', policies: ['isAuthenticated'] },

  //  ╔═╗╦ ╦╔╗    ╔╦╗╔═╗╔═╗╦╔═╗  ╦═╗╔═╗╦ ╦╔╦╗╔═╗╔═╗
  //  ╚═╗║ ║╠╩╗───║ ║ ║╠═╝║║    ╠╦╝║ ║║ ║ ║ ║╣ ╚═╗
  //  ╚═╝╚═╝╚═╝   ╩ ╚═╝╩  ╩╚═╝  ╩╚═╚═╝╚═╝ ╩ ╚═╝╚═╝

  // Public sub-topic routes (read)
  'GET /api/sub-topics': { controller: 'SubTopicController', action: 'list', policies: ['optionalAuth'] },
  'GET /api/topics/:topicId/sub-topics': { controller: 'SubTopicController', action: 'getByTopic', policies: ['optionalAuth'] },
  'POST /api/sub-topics/by-slugs': { controller: 'SubTopicController', action: 'getBySlugs', policies: ['optionalAuth'] },
  'GET /api/sub-topics/:idOrSlug': { controller: 'SubTopicController', action: 'findOne', policies: ['optionalAuth'] },
  'GET /api/sub-topics/:id/prerequisites': { controller: 'SubTopicController', action: 'getPrerequisites', policies: ['optionalAuth'] },

  // Admin sub-topic routes (write)
  'POST /api/sub-topics': { controller: 'SubTopicController', action: 'create', policies: ['isAuthenticated'] },
  'PUT /api/sub-topics/:id': { controller: 'SubTopicController', action: 'update', policies: ['isAuthenticated'] },
  'DELETE /api/sub-topics/:id': { controller: 'SubTopicController', action: 'delete', policies: ['isAuthenticated'] },

  // ... rest of routes ...

};

*/

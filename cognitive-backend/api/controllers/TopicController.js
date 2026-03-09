/**
 * TopicController
 *
 * Controller for topic management.
 * 
 * RESPONSIBILITIES:
 * - Handle topic retrieval (list, single, by grade)
 * - Handle topic creation, update, deletion (admin only)
 * - Filter topics by domain, grade, difficulty
 * 
 * ARCHITECTURE:
 * - Controllers handle HTTP concerns only
 * - Validation at controller level
 * - Business logic can be delegated to services if needed
 * - Responses follow REST conventions
 * 
 * @description :: Server-side actions for handling topics.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {

  /**
   * Get all topics
   * 
   * GET /api/topics
   * 
   * Query params (all optional):
   * - domain: Filter by domain (Math, CS, General, Mixed)
   * - gradeMin: Minimum grade level
   * - gradeMax: Maximum grade level
   * - isActive: Filter by active status (true/false)
   * - search: Search in name, description, tags
   * - limit: Number of results (default: 50)
   * - skip: Skip results for pagination (default: 0)
   */
  list: async function(req, res) {
    try {
      const { domain, gradeMin, gradeMax, isActive, search, limit = 50, skip = 0 } = req.query;

      // Build query
      const query = {};

      // Filter by active status
      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      // Filter by domain
      if (domain) {
        query.domain = { contains: domain };
      }

      // Filter by grade range
      if (gradeMin || gradeMax) {
        query.or = [];
        if (gradeMin) {
          query.or.push({ 'gradeRange.max': { '>=': parseInt(gradeMin) } });
        }
        if (gradeMax) {
          query.or.push({ 'gradeRange.min': { '<=': parseInt(gradeMax) } });
        }
      }

      // Search functionality
      if (search) {
        query.or = query.or || [];
        query.or.push(
          { name: { contains: search } },
          { description: { contains: search } },
          { tags: { contains: search } }
        );
      }

      // Fetch topics
      const topics = await Topic.find(query)
        .limit(parseInt(limit))
        .skip(parseInt(skip))
        .sort('displayOrder ASC');

      // Get total count
      const total = await Topic.count(query);

      return res.ok({
        message: 'Topics retrieved successfully',
        topics,
        meta: {
          total,
          limit: parseInt(limit),
          skip: parseInt(skip),
          count: topics.length,
        },
      });

    } catch (err) {
      sails.log.error('List topics error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve topics',
      });
    }
  },

  /**
   * Get topics for a specific grade
   * 
   * GET /api/topics/grade/:grade
   * 
   * Params:
   * - grade: Grade level (6-12)
   * 
   * Query params:
   * - limit: Number of results (default: 5)
   */
  getByGrade: async function(req, res) {
    try {
      const { grade } = req.params;
      const { limit = 5 } = req.query;

      if (!grade) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid grade parameter is required',
        });
      }

      // Resolve grade to a numeric order for gradeRange comparison.
      // Accepts a grade code string (e.g. 'GRADE_6') or a plain numeric string (e.g. '6').
      const GradingUtil = require('../utils/grading');
      let gradeOrder;

      if (isNaN(grade)) {
        // Grade code string — resolve via registry
        try {
          gradeOrder = GradingUtil.getGradeByCode(grade).order;
        } catch (e) {
          return res.badRequest({
            error: 'Bad Request',
            message: `Invalid grade code '${grade}'. Valid codes: ${GradingUtil.GRADES.map(g => g.code).join(', ')}`,
          });
        }
      } else {
        // Legacy numeric order
        gradeOrder = parseInt(grade);
      }

      const limitNum = parseInt(limit);

      // Fetch topics based on user role
      // Admin sees all topics, non-authenticated and non-admin users see only active ones
      // (Waterline doesn't support dot notation in queries without experimental flag)
      const where = {};
      if (!req.user || req.user.role !== 'admin') {
        where.isActive = true;
      }
      
      const allTopics = await Topic.find({
        where,
        sort: 'displayOrder ASC',
      });

      // Filter topics where grade order falls within gradeRange
      const filteredTopics = allTopics.filter(topic => {
        const gradeRange = topic.gradeRange || { min: 6, max: 12 };
        return gradeOrder >= gradeRange.min && gradeOrder <= gradeRange.max;
      });

      // Apply limit
      const topics = filteredTopics.slice(0, limitNum);

      return res.ok({
        message: `Topics for grade ${grade} retrieved successfully`,
        grade: grade,
        gradeOrder,
        topics,
        count: topics.length,
      });

    } catch (err) {
      sails.log.error('Get topics by grade error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve topics for grade',
      });
    }
  },

  /**
   * Get a single topic by ID or slug
   * 
   * GET /api/topics/:idOrSlug
   */
  findOne: async function(req, res) {
    try {
      const { idOrSlug } = req.params;

      if (!idOrSlug) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID or slug is required',
        });
      }

      // Try to find by ID first, then by slug
      let topic = await Topic.findOne({ id: idOrSlug });
      if (!topic) {
        topic = await Topic.findOne({ slug: idOrSlug });
      }

      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Fetch related topics if they exist
      let relatedTopicsData = [];
      if (topic.relatedTopics && topic.relatedTopics.length > 0) {
        relatedTopicsData = await Topic.find({
          where: { id: { in: topic.relatedTopics } },
          select: ['id', 'name', 'slug', 'description'],
        });
      }

      // Fetch prerequisite topics if they exist
      let prerequisitesData = [];
      if (topic.prerequisites && topic.prerequisites.length > 0) {
        prerequisitesData = await Topic.find({
          where: { id: { in: topic.prerequisites } },
          select: ['id', 'name', 'slug', 'description'],
        });
      }

      return res.ok({
        message: 'Topic retrieved successfully',
        topic,
        relatedTopics: relatedTopicsData,
        prerequisites: prerequisitesData,
      });

    } catch (err) {
      sails.log.error('Find topic error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve topic',
      });
    }
  },

  /**
   * Create a new topic
   * 
   * POST /api/topics
   * 
   * Body:
   * {
   *   "name": "Logical Reasoning",
   *   "description": "Problems requiring logical thinking...",
   *   "domain": ["General"],
   *   "gradeRange": { "min": 6, "max": 12 },
   *   "difficultyRange": { "min": 1, "max": 60 },
   *   "tags": ["logic", "reasoning"],
   *   "displayOrder": 1
   * }
   * 
   * Note: This should be protected with admin policy
   */
  create: async function(req, res) {
    try {
      const {
        name,
        description,
        domain,
        grades,
        gradeRange,
        difficultyRange,
        tags,
        relatedTopics,
        prerequisites,
        displayOrder,
        isActive,
      } = req.body;

      // Validation
      if (!name || !description) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Name and description are required',
        });
      }

      // Generate slug from name
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      // Create topic
      const topic = await Topic.create({
        name,
        slug,
        description,
        domain,
        grades,
        gradeRange,
        difficultyRange,
        tags,
        relatedTopics,
        prerequisites,
        displayOrder,
        isActive,
      }).fetch();

      return res.status(201).json({
        message: 'Topic created successfully',
        topic,
      });

    } catch (err) {
      sails.log.error('Create topic error:', err);
      
      // Handle unique constraint errors
      if (err.code === 'E_UNIQUE') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'A topic with this name already exists',
        });
      }

      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create topic',
      });
    }
  },

  /**
   * Update a topic
   * 
   * PUT /api/topics/:id
   * 
   * Body: Same as create (all fields optional)
   * 
   * Note: This should be protected with admin policy
   */
  update: async function(req, res) {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        domain,
        grades,
        gradeRange,
        difficultyRange,
        tags,
        relatedTopics,
        prerequisites,
        displayOrder,
        isActive,
      } = req.body;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      // Check if topic exists
      const existingTopic = await Topic.findOne({ id });
      if (!existingTopic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Build update object
      const updates = {};
      if (name !== undefined) {
        updates.name = name;
        // Regenerate slug if name changes
        updates.slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      }
      if (description !== undefined) updates.description = description;
      if (domain !== undefined) updates.domain = domain;
      if (grades !== undefined) updates.grades = grades;
      if (gradeRange !== undefined) updates.gradeRange = gradeRange;
      if (difficultyRange !== undefined) updates.difficultyRange = difficultyRange;
      if (tags !== undefined) updates.tags = tags;
      if (relatedTopics !== undefined) updates.relatedTopics = relatedTopics;
      if (prerequisites !== undefined) updates.prerequisites = prerequisites;
      if (displayOrder !== undefined) updates.displayOrder = displayOrder;
      if (isActive !== undefined) updates.isActive = isActive;

      // Update topic
      const updatedTopic = await Topic.updateOne({ id }).set(updates);

      if (!updatedTopic) {
        return res.serverError({
          error: 'Internal Server Error',
          message: 'Failed to update topic',
        });
      }

      return res.ok({
        message: 'Topic updated successfully',
        topic: updatedTopic,
      });

    } catch (err) {
      sails.log.error('Update topic error:', err);
      
      // Handle unique constraint errors
      if (err.code === 'E_UNIQUE') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'A topic with this name already exists',
        });
      }

      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to update topic',
      });
    }
  },

  /**
   * Delete a topic
   * 
   * DELETE /api/topics/:id
   * 
   * Note: This should be protected with admin policy
   * Consider soft delete by setting isActive=false instead
   */
  delete: async function(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Check if topic has associated skill matrix entries
      const skillMatrixCount = await SkillMatrix.count({ topicId: id, isActive: true });
      if (skillMatrixCount > 0) {
        return res.badRequest({
          error: 'Cannot Delete Topic',
          message: `This topic has ${skillMatrixCount} associated skill matrix ${skillMatrixCount === 1 ? 'entry' : 'entries'}. Topics with skill matrices cannot be deleted. You can mark this topic as inactive instead.`,
          hasSkillMatrix: true,
          skillMatrixCount: skillMatrixCount,
        });
      }

      // Soft delete by setting isActive to false
      await Topic.updateOne({ id }).set({ isActive: false });

      return res.ok({
        message: 'Topic deactivated successfully',
        topic: { id: topic.id, name: topic.name, isActive: false },
      });

    } catch (err) {
      sails.log.error('Delete topic error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to delete topic',
      });
    }
  },

  /**
   * Get topic statistics
   * 
   * GET /api/topics/:id/stats
   * 
   * Returns:
   * - Total questions for this topic
   * - Average difficulty
   * - Student engagement metrics
   */
  getStats: async function(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Get question count for this topic
      // Note: Adjust based on your Question model structure
      const questionCount = await Question.count({ topicId: id });

      return res.ok({
        message: 'Topic statistics retrieved successfully',
        topic: {
          id: topic.id,
          name: topic.name,
          slug: topic.slug,
        },
        stats: {
          questionsCount: questionCount,
          isActive: topic.isActive,
          domains: topic.domain,
          gradeRange: topic.gradeRange,
          difficultyRange: topic.difficultyRange,
        },
      });

    } catch (err) {
      sails.log.error('Get topic stats error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve topic statistics',
      });
    }
  },

  //  ╔═╗╦╔═╦╦  ╦    ╔╦╗╔═╗╔╦╗╦═╗╦═╗ ╦  ╔╦╗╔═╗╔╗╔╔═╗╔═╗╔═╗╔╦╗╔═╗╔╗╔╔╦╗
  //  ╚═╗╠╩╗║║  ║    ║║║╠═╣ ║ ╠╦╝║╔╩╦╝  ║║║╠═╣║║║╠═╣║ ╦║╣ ║║║║╣ ║║║ ║ 
  //  ╚═╝╩ ╩╩╩═╝╩═╝  ╩ ╩╩ ╩ ╩ ╩╚═╩╩ ╚═  ╩ ╩╩ ╩╝╚╝╩ ╩╚═╝╚═╝╩ ╩╚═╝╝╚╝ ╩ 

  /**
   * Get skill matrix for a topic (all grades)
   * 
   * GET /api/topics/:id/skills
   * 
   * Returns all skill matrix entries for the topic across all grades
   */
  getSkillMatrix: async function(req, res) {
    try {
      console.log('========== GET SKILL MATRIX ACTION START ==========');
      console.log('Request URL:', req.url);
      console.log('req.user:', req.user);
      console.log('User role:', req.user?.role);
      
      const { id } = req.params;
      console.log('Getting skill matrix for topic ID:', id);
      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Get all skill matrix entries for this topic
      // Admin sees all entries, non-authenticated and non-admin users see only active ones
      const query = { topicId: id };
      if (!req.user || req.user.role !== 'admin') {
        query.isActive = true;
        console.log('Filtering by isActive=true (user role:', req.user?.role || 'none', ')');
      } else {
        console.log('Admin user - showing all entries');
      }
      console.log('Query:', query);
      
      const skillMatrix = await SkillMatrix.find(query).sort('gradeOrder ASC');
      
      // Populate SubTopic data for consistency
      const populatedSkillMatrix = await SkillMatrix.populateSubTopics(skillMatrix);
      
      console.log('========== GET SKILL MATRIX ACTION END ==========');

      return res.ok({
        message: 'Skill matrix retrieved successfully',
        topic: {
          id: topic.id,
          name: topic.name,
          slug: topic.slug,
        },
        skillMatrix: populatedSkillMatrix,
        count: populatedSkillMatrix.length,
      });

    } catch (err) {
      sails.log.error('Get skill matrix error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve skill matrix',
      });
    }
  },

  /**
   * Get skill matrix for a topic at a specific grade
   * 
   * GET /api/topics/:id/skills/:grade
   * 
   * Returns skill matrix entry for the topic at the specified grade
   */
  getSkillMatrixByGrade: async function(req, res) {
    try {
      const { id, grade } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      if (!grade || typeof grade !== 'string') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid grade code is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Get skill matrix entry for this topic-grade combination
      // Admin sees all entries, non-authenticated and non-admin users see only active ones
      const query = {
        topicId: id,
        grade: grade,
      };
      if (!req.user || req.user.role !== 'admin') {
        query.isActive = true;
      }
      
      const skillMatrix = await SkillMatrix.findOne(query);

      if (!skillMatrix) {
        return res.notFound({
          error: 'Not Found',
          message: `No skill matrix found for topic at grade ${grade}`,
        });
      }

      // Populate SubTopic data for consistency
      const populatedSkillMatrix = await SkillMatrix.populateSubTopics(skillMatrix);

      return res.ok({
        message: 'Skill matrix retrieved successfully',
        topic: {
          id: topic.id,
          name: topic.name,
          slug: topic.slug,
        },
        skillMatrix: populatedSkillMatrix,
      });

    } catch (err) {
      sails.log.error('Get skill matrix by grade error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve skill matrix',
      });
    }
  },

  /**
   * Create skill matrix entry for a topic
   * 
   * POST /api/topics/:id/skills
   * 
   * Body:
   * {
   *   "grade": 8,
   *   "subTopics": [...],
   *   "learningObjectives": [...],
   *   "prerequisites": [...],
   *   "difficultyRange": { "min": 1, "max": 60 },
   *   "boards": ["CBSE", "ICSE"],
   *   "estimatedHours": 10,
   *   "bloomLevels": ["understand", "apply"],
   *   "realWorldApplications": [...],
   *   "commonMisconceptions": [...]
   * }
   * 
   * Note: This should be protected with admin policy
   */
  createSkillMatrix: async function(req, res) {
    try {
      const { id } = req.params;
      const {
        grade,
        gradeOrder,
        stage,
        board,
        subTopics,
        learningObjectives,
        prerequisites,
        difficultyRange,
        boards,
        estimatedHours,
        bloomLevels,
        realWorldApplications,
        commonMisconceptions,
        metadata,
      } = req.body;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      if (!grade || typeof grade !== 'string') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid grade code is required (e.g., GRADE_1, GRADE_6)',
        });
      }

      if (!gradeOrder || typeof gradeOrder !== 'number') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid gradeOrder is required',
        });
      }

      if (!stage) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid stage is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Check if skill matrix already exists for this topic-grade
      const existing = await SkillMatrix.findOne({
        topicId: id,
        grade: grade,
      });

      if (existing) {
        return res.badRequest({
          error: 'Bad Request',
          message: `Skill matrix already exists for this topic at grade ${grade}`,
        });
      }

      // Create skill matrix entry
      const skillMatrix = await SkillMatrix.create({
        topicId: id,
        grade: grade,
        gradeOrder: gradeOrder,
        stage: stage,
        board: board,
        subTopics,
        learningObjectives,
        prerequisites,
        difficultyRange,
        boards,
        estimatedHours,
        bloomLevels,
        realWorldApplications,
        commonMisconceptions,
        metadata,
      }).fetch();

      // Populate SubTopic data for consistency
      const populatedSkillMatrix = await SkillMatrix.populateSubTopics(skillMatrix);

      return res.status(201).json({
        message: 'Skill matrix created successfully',
        skillMatrix: populatedSkillMatrix,
      });

    } catch (err) {
      sails.log.error('Create skill matrix error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create skill matrix',
      });
    }
  },

  /**
   * Update skill matrix entry for a topic-grade
   * 
   * PUT /api/topics/:id/skills/:grade
   * 
   * Body: Same as create (all fields optional)
   * 
   * Note: This should be protected with admin policy
   */
  updateSkillMatrix: async function(req, res) {
    try {
      const { id, grade } = req.params;
      const {
        gradeOrder,
        stage,
        board,
        subTopics,
        learningObjectives,
        prerequisites,
        difficultyRange,
        boards,
        estimatedHours,
        bloomLevels,
        realWorldApplications,
        commonMisconceptions,
        isActive,
        metadata,
      } = req.body;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      if (!grade || typeof grade !== 'string') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid grade code is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Check if skill matrix exists
      const existing = await SkillMatrix.findOne({
        topicId: id,
        grade: grade,
      });

      if (!existing) {
        return res.notFound({
          error: 'Not Found',
          message: `No skill matrix found for topic at grade ${grade}`,
        });
      }

      // Build update object
      const updates = {};
      if (gradeOrder !== undefined) updates.gradeOrder = gradeOrder;
      if (stage !== undefined) updates.stage = stage;
      if (board !== undefined) updates.board = board;
      if (subTopics !== undefined) updates.subTopics = subTopics;
      if (learningObjectives !== undefined) updates.learningObjectives = learningObjectives;
      if (prerequisites !== undefined) updates.prerequisites = prerequisites;
      if (difficultyRange !== undefined) updates.difficultyRange = difficultyRange;
      if (boards !== undefined) updates.boards = boards;
      if (estimatedHours !== undefined) updates.estimatedHours = estimatedHours;
      if (bloomLevels !== undefined) updates.bloomLevels = bloomLevels;
      if (realWorldApplications !== undefined) updates.realWorldApplications = realWorldApplications;
      if (commonMisconceptions !== undefined) updates.commonMisconceptions = commonMisconceptions;
      if (isActive !== undefined) updates.isActive = isActive;
      if (metadata !== undefined) updates.metadata = metadata;

      // Update skill matrix
      const updatedSkillMatrix = await SkillMatrix.updateOne({
        topicId: id,
        grade: grade,
      }).set(updates);

      if (!updatedSkillMatrix) {
        return res.serverError({
          error: 'Internal Server Error',
          message: 'Failed to update skill matrix',
        });
      }

      // Populate SubTopic data for consistency
      const populatedSkillMatrix = await SkillMatrix.populateSubTopics(updatedSkillMatrix);

      return res.ok({
        message: 'Skill matrix updated successfully',
        skillMatrix: populatedSkillMatrix,
      });

    } catch (err) {
      sails.log.error('Update skill matrix error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to update skill matrix',
      });
    }
  },

  /**
   * Delete skill matrix entry for a topic-grade
   * 
   * DELETE /api/topics/:id/skills/:grade
   * 
   * Note: This should be protected with admin policy
   * Performs soft delete by setting isActive=false
   */
  deleteSkillMatrix: async function(req, res) {
    try {
      const { id, grade } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      if (!grade || typeof grade !== 'string') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid grade code is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Check if skill matrix exists
      const skillMatrix = await SkillMatrix.findOne({
        topicId: id,
        grade: grade,
      });

      if (!skillMatrix) {
        return res.notFound({
          error: 'Not Found',
          message: `No skill matrix found for topic at grade ${grade}`,
        });
      }

      // Soft delete by setting isActive to false
      await SkillMatrix.updateOne({
        topicId: id,
        grade: grade,
      }).set({ isActive: false });

      return res.ok({
        message: 'Skill matrix deactivated successfully',
        skillMatrix: {
          topicId: id,
          grade: grade,
          isActive: false,
        },
      });

    } catch (err) {
      sails.log.error('Delete skill matrix error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to delete skill matrix',
      });
    }
  },

  /**
   * Get prerequisites for a topic at a specific grade
   * 
   * GET /api/topics/:id/skills/:grade/prerequisites
   * 
   * Returns all prerequisite skills that should be mastered before this topic-grade
   */
  getPrerequisites: async function(req, res) {
    try {
      const { id, grade } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      if (!grade || isNaN(grade)) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Valid grade is required',
        });
      }

      const gradeNum = parseInt(grade);

      // Check if topic exists
      const topic = await Topic.findOne({ id });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Get skill matrix entry
      // Admin sees all entries, non-authenticated and non-admin users see only active ones
      const query = {
        topicId: id,
        grade: gradeNum,
      };
      if (!req.user || req.user.role !== 'admin') {
        query.isActive = true;
      }
      
      const skillMatrix = await SkillMatrix.findOne(query);

      if (!skillMatrix) {
        return res.notFound({
          error: 'Not Found',
          message: `No skill matrix found for topic at grade ${grade}`,
        });
      }

      return res.ok({
        message: 'Prerequisites retrieved successfully',
        topic: {
          id: topic.id,
          name: topic.name,
          slug: topic.slug,
        },
        grade: gradeNum,
        prerequisites: skillMatrix.prerequisites || [],
      });

    } catch (err) {
      sails.log.error('Get prerequisites error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve prerequisites',
      });
    }
  },

};

/**
 * SubTopicController
 *
 * Controller for managing sub-topics (skills).
 * 
 * RESPONSIBILITIES:
 * - CRUD operations for sub-topics
 * - Search and filter sub-topics by topic, complexity, grade range
 * - Manage sub-topic relationships (prerequisites)
 * - Bulk operations (import, export)
 * 
 * @description :: Server-side actions for handling sub-topics.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {

  /**
   * Get all sub-topics
   * 
   * GET /api/sub-topics
   * 
   * Query params:
   * - complexity: Filter by complexity level (basic, intermediate, advanced)
   * - search: Search in name, description, keywords
   * - isActive: Filter by active status
   * - limit: Number of results (default: 50)
   * - skip: Skip results for pagination (default: 0)
   */
  list: async function(req, res) {
    try {
      const { 
        complexity, 
        search, 
        isActive, 
        limit = 50, 
        skip = 0 
      } = req.query;

      // Build query
      const query = {};

      if (complexity) {
        query.complexity = complexity;
      }

      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      // Search functionality
      if (search) {
        query.or = [
          { name: { contains: search } },
          { description: { contains: search } },
          { keywords: { contains: search } },
        ];
      }

      // Fetch sub-topics
      const subTopics = await SubTopic.find(query)
        .limit(parseInt(limit))
        .skip(parseInt(skip))
        .sort('name ASC');

      // Get total count
      const total = await SubTopic.count(query);

      return res.ok({
        message: 'Sub-topics retrieved successfully',
        subTopics,
        meta: {
          total,
          limit: parseInt(limit),
          skip: parseInt(skip),
          count: subTopics.length,
        },
      });

    } catch (err) {
      sails.log.error('List sub-topics error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve sub-topics',
      });
    }
  },

  /**
   * Get sub-topics for a specific topic
   * Finds all SkillMatrix entries for the topic and returns unique sub-topics
   * 
   * GET /api/topics/:topicId/sub-topics
   */
  getByTopic: async function(req, res) {
    try {
      const { topicId } = req.params;
      const { isActive, grade } = req.query;

      if (!topicId) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Topic ID is required',
        });
      }

      // Check if topic exists
      const topic = await Topic.findOne({ id: topicId });
      if (!topic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Topic not found',
        });
      }

      // Find all skill matrix entries for this topic
      const skillMatrixQuery = { topicId, isActive: true };
      if (grade) {
        skillMatrixQuery.grade = grade;
      }
      
      const skillMatrices = await SkillMatrix.find(skillMatrixQuery);

      // Extract unique sub-topic slugs from all skill matrices
      const subTopicSlugsSet = new Set();
      skillMatrices.forEach(sm => {
        if (sm.subTopics && Array.isArray(sm.subTopics)) {
          sm.subTopics.forEach(slug => subTopicSlugsSet.add(slug));
        }
      });

      const subTopicSlugs = Array.from(subTopicSlugsSet);

      // Fetch sub-topics
      let subTopics = [];
      if (subTopicSlugs.length > 0) {
        const subTopicQuery = {
          where: { slug: { in: subTopicSlugs } },
          sort: 'name ASC'
        };
        
        if (isActive !== undefined) {
          subTopicQuery.where.isActive = isActive === 'true';
        }
        
        subTopics = await SubTopic.find(subTopicQuery);
      }

      return res.ok({
        message: 'Sub-topics retrieved successfully',
        topic: {
          id: topic.id,
          name: topic.name,
          slug: topic.slug,
        },
        subTopics,
        count: subTopics.length,
      });

    } catch (err) {
      sails.log.error('Get sub-topics by topic error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve sub-topics',
      });
    }
  },

  /**
   * Get sub-topics by slugs (bulk retrieval)
   * 
   * POST /api/sub-topics/by-slugs
   * 
   * Body: { slugs: ["slug1", "slug2", ...] }
   * 
   * Used by SkillMatrix to efficiently fetch multiple sub-topics at once
   */
  getBySlugs: async function(req, res) {
    try {
      const { slugs } = req.body;

      if (!slugs || !Array.isArray(slugs) || slugs.length === 0) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Array of slugs is required',
        });
      }

      // Fetch all sub-topics with matching slugs
      const subTopics = await SubTopic.find({
        where: { slug: { in: slugs } },
        sort: 'name ASC',
      });

      // Create a map for easy lookup
      const subTopicMap = {};
      subTopics.forEach(st => {
        subTopicMap[st.slug] = st;
      });

      // Return in the same order as requested slugs
      const orderedSubTopics = slugs
        .map(slug => subTopicMap[slug])
        .filter(st => st !== undefined);

      return res.ok({
        message: 'Sub-topics retrieved successfully',
        subTopics: orderedSubTopics,
        count: orderedSubTopics.length,
      });

    } catch (err) {
      sails.log.error('Get sub-topics by slugs error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve sub-topics',
      });
    }
  },

  /**
   * Get a single sub-topic by ID or slug
   * 
   * GET /api/sub-topics/:idOrSlug
   */
  findOne: async function(req, res) {
    try {
      const { idOrSlug } = req.params;

      if (!idOrSlug) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Sub-topic ID or slug is required',
        });
      }

      // Try to find by ID first, then by slug
      let subTopic = await SubTopic.findOne({ id: idOrSlug });
      if (!subTopic) {
        subTopic = await SubTopic.findOne({ slug: idOrSlug });
      }

      if (!subTopic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Sub-topic not found',
        });
      }

      return res.ok({
        message: 'Sub-topic retrieved successfully',
        subTopic,
      });

    } catch (err) {
      sails.log.error('Find sub-topic error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve sub-topic',
      });
    }
  },

  /**
   * Create a new sub-topic
   * 
   * POST /api/sub-topics
   * 
   * Body:
   * {
   *   "name": "Linear Equations",
   *   "description": "...",
   *   "complexity": "basic",
   *   "keywords": ["linear", "equation"],
   *   "prerequisites": []
   * }
   * 
   * Note: Sub-topics are associated with topics via SkillMatrix entries, not directly.
   * After creating a sub-topic, add its slug to the appropriate SkillMatrix.subTopics array.
   */
  create: async function(req, res) {
    try {
      const {
        name,
        description,
        complexity,
        keywords,
        prerequisites,
        estimatedHours,
        learningOutcomes,
        examples,
        commonMisconceptions,
        resources,
        metadata,
      } = req.body;

      // Validation
      if (!name || !description) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Name and description are required',
        });
      }

      // Create sub-topic (slug is auto-generated in beforeCreate hook)
      const subTopic = await SubTopic.create({
        name,
        description,
        complexity: complexity || 'basic',
        keywords: keywords || [],
        prerequisites: prerequisites || [],
        estimatedHours,
        learningOutcomes: learningOutcomes || [],
        examples: examples || [],
        commonMisconceptions: commonMisconceptions || [],
        resources: resources || [],
        metadata: metadata || {},
      }).fetch();

      return res.status(201).json({
        message: 'Sub-topic created successfully',
        subTopic,
      });

    } catch (err) {
      sails.log.error('Create sub-topic error:', err);

      // Handle unique constraint errors
      if (err.code === 'E_UNIQUE') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'A sub-topic with this name already exists for this topic',
        });
      }

      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create sub-topic',
      });
    }
  },

  /**
   * Update a sub-topic
   * 
   * PUT /api/sub-topics/:id
   */
  update: async function(req, res) {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        complexity,
        keywords,
        prerequisites,
        estimatedHours,
        learningOutcomes,
        examples,
        commonMisconceptions,
        resources,
        isActive,
        metadata,
      } = req.body;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Sub-topic ID is required',
        });
      }

      // Check if sub-topic exists
      const existingSubTopic = await SubTopic.findOne({ id });
      if (!existingSubTopic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Sub-topic not found',
        });
      }

      // Build update object
      const updates = {};
      if (name !== undefined) updates.name = name;
      if (description !== undefined) updates.description = description;
      if (complexity !== undefined) updates.complexity = complexity;
      if (keywords !== undefined) updates.keywords = keywords;
      if (prerequisites !== undefined) updates.prerequisites = prerequisites;
      if (estimatedHours !== undefined) updates.estimatedHours = estimatedHours;
      if (learningOutcomes !== undefined) updates.learningOutcomes = learningOutcomes;
      if (examples !== undefined) updates.examples = examples;
      if (commonMisconceptions !== undefined) updates.commonMisconceptions = commonMisconceptions;
      if (resources !== undefined) updates.resources = resources;
      if (isActive !== undefined) updates.isActive = isActive;
      if (metadata !== undefined) updates.metadata = metadata;

      // Update sub-topic (slug is auto-regenerated if name changes)
      const updatedSubTopic = await SubTopic.updateOne({ id }).set(updates);

      if (!updatedSubTopic) {
        return res.serverError({
          error: 'Internal Server Error',
          message: 'Failed to update sub-topic',
        });
      }

      return res.ok({
        message: 'Sub-topic updated successfully',
        subTopic: updatedSubTopic,
      });

    } catch (err) {
      sails.log.error('Update sub-topic error:', err);

      // Handle unique constraint errors
      if (err.code === 'E_UNIQUE') {
        return res.badRequest({
          error: 'Bad Request',
          message: 'A sub-topic with this name already exists',
        });
      }

      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to update sub-topic',
      });
    }
  },

  /**
   * Delete a sub-topic (soft delete)
   * 
   * DELETE /api/sub-topics/:id
   */
  delete: async function(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Sub-topic ID is required',
        });
      }

      // Check if sub-topic exists
      const subTopic = await SubTopic.findOne({ id });
      if (!subTopic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Sub-topic not found',
        });
      }

      // Check if sub-topic is referenced in any skill matrices
      const skillMatrixCount = await SkillMatrix.count({
        subTopics: { contains: subTopic.slug },
        isActive: true,
      });

      if (skillMatrixCount > 0) {
        return res.badRequest({
          error: 'Cannot Delete Sub-Topic',
          message: `This sub-topic is referenced in ${skillMatrixCount} skill matrix ${skillMatrixCount === 1 ? 'entry' : 'entries'}. Remove it from all skill matrices before deleting, or mark it as inactive instead.`,
          hasReferences: true,
          referenceCount: skillMatrixCount,
        });
      }

      // Soft delete
      await SubTopic.updateOne({ id }).set({ isActive: false });

      return res.ok({
        message: 'Sub-topic deactivated successfully',
        subTopic: { id: subTopic.id, name: subTopic.name, isActive: false },
      });

    } catch (err) {
      sails.log.error('Delete sub-topic error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to delete sub-topic',
      });
    }
  },

  /**
   * Get prerequisites for a sub-topic
   * 
   * GET /api/sub-topics/:id/prerequisites
   * 
   * Returns the full sub-topic objects for all prerequisites
   */
  getPrerequisites: async function(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Bad Request',
          message: 'Sub-topic ID is required',
        });
      }

      // Get the sub-topic
      const subTopic = await SubTopic.findOne({ id });
      if (!subTopic) {
        return res.notFound({
          error: 'Not Found',
          message: 'Sub-topic not found',
        });
      }

      // Get all prerequisite sub-topics
      const prerequisites = [];
      if (subTopic.prerequisites && subTopic.prerequisites.length > 0) {
        const prereqSubTopics = await SubTopic.find({
          where: { slug: { in: subTopic.prerequisites } },
        });
        prerequisites.push(...prereqSubTopics);
      }

      return res.ok({
        message: 'Prerequisites retrieved successfully',
        subTopic: {
          id: subTopic.id,
          name: subTopic.name,
          slug: subTopic.slug,
        },
        prerequisites,
        count: prerequisites.length,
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

/**
 * LearningPathController.js
 *
 * Controller for managing learning paths and topic progression.
 * Provides endpoints for assigning paths, retrieving topics, and managing path content.
 */

/**
 * Helper function to populate topic details for learning paths
 * Converts join table records to actual Topic objects with order preserved
 */
async function populatePathTopics(paths) {
  const pathsArray = Array.isArray(paths) ? paths : [paths];
  
  for (const path of pathsArray) {
    if (path.topics && path.topics.length > 0) {
      // Fetch all topic details
      const topicIds = path.topics.map(pt => pt.topicId);
      const topics = await Topic.find({ id: topicIds });
      
      // Create a map for quick lookup
      const topicMap = {};
      topics.forEach(topic => {
        topicMap[topic.id] = topic;
      });
      
      // Replace join table records with actual topics, preserving order
      path.topics = path.topics
        .map(pt => {
          const topic = topicMap[pt.topicId];
          if (topic) {
            return {
              ...topic,
              order: pt.order,
              isOptional: pt.isOptional
            };
          }
          return null;
        })
        .filter(t => t !== null)
        .sort((a, b) => a.order - b.order);
    }
  }
  
  return Array.isArray(paths) ? pathsArray : pathsArray[0];
}

module.exports = {

  /**
   * Assign a learning path to a user
   * If a user-specific path exists, return it. Otherwise, clone the default path.
   *
   * POST /api/learning-path/assign
   *
   * Body:
   * {
   *   "userId": "user-id",
   *   "grade": "GRADE_6",
   *   "subject": "Math"
   * }
   *
   * Response:
   * {
   *   "success": true,
   *   "path": { ... learning path with ordered topics ... }
   * }
   */
  assignPath: async function (req, res) {
    try {
      const { userId, grade, subject } = req.body;

      // Validate required parameters
      if (!userId) {
        return res.badRequest({ error: 'userId is required' });
      }
      if (!grade) {
        return res.badRequest({ error: 'grade is required' });
      }
      if (!subject) {
        return res.badRequest({ error: 'subject is required' });
      }

      sails.log.info(`[LearningPathController] Assigning path for user=${userId}, grade=${grade}, subject=${subject}`);

      // Get or create user-specific path
      const path = await LearningPathService.getOrAssignLearningPath(userId, grade, subject);

      return res.ok({
        success: true,
        data: path
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in assignPath:', error);
      return res.serverError({
        error: 'Failed to assign learning path',
        message: error.message
      });
    }
  },

  /**
   * Get ordered topics for a learning path
   *
   * GET /api/learning-path/:pathId/topics
   *
   * Params:
   * - pathId: Learning path ID
   *
   * Response:
   * {
   *   "success": true,
   *   "topics": [ ... ordered topics ... ]
   * }
   */
  getPathTopics: async function (req, res) {
    try {
      const { pathId } = req.params;

      if (!pathId) {
        return res.badRequest({ error: 'pathId is required' });
      }

      sails.log.info(`[LearningPathController] Fetching topics for path=${pathId}`);

      const topics = await LearningPathService.getTopicsForPath(pathId);

      return res.ok({
        success: true,
        pathId: pathId,
        data: topics
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in getPathTopics:', error);
      return res.serverError({
        error: 'Failed to retrieve path topics',
        message: error.message
      });
    }
  },

  /**
   * Create a new learning path from topic IDs
   * Admin endpoint
   *
   * POST /api/learning-path/create
   *
   * Body:
   * {
   *   "name": "Grade 6 Math Path",
   *   "subject": "Math",
   *   "grade": "GRADE_6",
   *   "topicIds": ["topic-id-1", "topic-id-2", ...],
   *   "stage": "SCHOOL",              // optional
   *   "difficulty": "standard",        // optional
   *   "description": "...",            // optional
   *   "isDefault": false               // optional
   * }
   *
   * Response:
   * {
   *   "success": true,
   *   "path": { ... created learning path with topics ... }
   * }
   */
  createPath: async function (req, res) {
    try {
      const { name, subject, grade, topicIds, stage, difficulty, description, isDefault } = req.body;

      // Validate required parameters
      if (!name) {
        return res.badRequest({ error: 'name is required' });
      }
      if (!subject) {
        return res.badRequest({ error: 'subject is required' });
      }
      if (!grade) {
        return res.badRequest({ error: 'grade is required' });
      }
      if (!topicIds || !Array.isArray(topicIds) || topicIds.length === 0) {
        return res.badRequest({ error: 'topicIds must be a non-empty array' });
      }

      sails.log.info(`[LearningPathController] Creating path: ${name} for ${grade} ${subject}`);

      const path = await LearningPathService.createPathFromTopics({
        name,
        subject,
        grade,
        topicIds,
        stage,
        difficulty,
        description,
        isDefault
      });

      return res.ok({
        success: true,
        data: path
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in createPath:', error);
      return res.serverError({
        error: 'Failed to create learning path',
        message: error.message
      });
    }
  },

  /**
   * Update the order of topics in a learning path
   *
   * PUT /api/learning-path/:pathId/topics/order
   *
   * Params:
   * - pathId: Learning path ID
   *
   * Body:
   * {
   *   "topicOrders": [
   *     { "topicId": "topic-id-1", "order": 1 },
   *     { "topicId": "topic-id-2", "order": 2 },
   *     ...
   *   ]
   * }
   *
   * Response:
   * {
   *   "success": true,
   *   "path": { ... updated learning path with reordered topics ... }
   * }
   */
  updateTopicOrder: async function (req, res) {
    try {
      const { pathId } = req.params;
      const { topicOrders } = req.body;

      if (!pathId) {
        return res.badRequest({ error: 'pathId is required' });
      }
      if (!topicOrders || !Array.isArray(topicOrders) || topicOrders.length === 0) {
        return res.badRequest({ error: 'topicOrders must be a non-empty array' });
      }

      sails.log.info(`[LearningPathController] Updating topic order for path=${pathId}`);

      const path = await LearningPathService.updateTopicOrder(pathId, topicOrders);

      return res.ok({
        success: true,
        data: path
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in updateTopicOrder:', error);
      return res.serverError({
        error: 'Failed to update topic order',
        message: error.message
      });
    }
  },

  /**
   * Get default learning path for a grade and subject
   *
   * GET /api/learning-path/default
   *
   * Query params:
   * - grade: Grade code (e.g., 'GRADE_6')
   * - subject: Subject name (e.g., 'Math')
   *
   * Response:
   * {
   *   "success": true,
   *   "path": { ... default learning path with ordered topics ... }
   * }
   */
  getDefaultPath: async function (req, res) {
    try {
      const { grade, subject } = req.query;

      if (!grade) {
        return res.badRequest({ error: 'grade query parameter is required' });
      }
      if (!subject) {
        return res.badRequest({ error: 'subject query parameter is required' });
      }

      sails.log.info(`[LearningPathController] Fetching default path for grade=${grade}, subject=${subject}`);

      const path = await LearningPathService.getDefaultPath(grade, subject);

      if (!path) {
        return res.notFound({
          error: 'No default path found',
          message: `No default learning path exists for grade=${grade}, subject=${subject}`
        });
      }

      return res.ok({
        success: true,
        data: path
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in getDefaultPath:', error);
      return res.serverError({
        error: 'Failed to retrieve default path',
        message: error.message
      });
    }
  },

  /**
   * Get all learning paths
   *
   * GET /api/learning-path
   *
   * Query params (optional):
   * - grade: Filter by grade
   * - subject: Filter by subject
   * - isDefault: Filter by default paths
   *
   * Response:
   * {
   *   "success": true,
   *   "data": [ ... array of learning paths ... ]
   * }
   */
  list: async function (req, res) {
    try {
      const { grade, subject, isDefault } = req.query;

      sails.log.info('[LearningPathController] Fetching all learning paths');

      // Build query criteria
      const criteria = {};
      if (grade) criteria.grade = grade;
      if (subject) criteria.subject = subject;
      if (isDefault !== undefined) criteria.isDefault = isDefault === 'true';

      // Fetch learning paths with topics
      let paths = await LearningPath.find(criteria)
        .populate('topics', {
          sort: 'order ASC'
        });

      // Populate full topic details
      paths = await populatePathTopics(paths);

      return res.ok({
        success: true,
        data: paths
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in list:', error);
      return res.serverError({
        error: 'Failed to retrieve learning paths',
        message: error.message
      });
    }
  },

  /**
   * Get a single learning path by ID
   *
   * GET /api/learning-path/:id
   *
   * Params:
   * - id: Learning path ID
   *
   * Response:
   * {
   *   "success": true,
   *   "data": { ... learning path with topics ... }
   * }
   */
  findOne: async function (req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({ error: 'id is required' });
      }

      let path = await LearningPath.findOne({ id })
        .populate('topics', {
          sort: 'order ASC'
        });

      if (!path) {
        return res.notFound({
          error: 'Learning path not found',
          message: `No learning path exists with id=${id}`
        });
      }

      // Populate full topic details
      path = await populatePathTopics(path);

      return res.ok({
        success: true,
        data: path
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in findOne:', error);
      return res.serverError({
        error: 'Failed to retrieve learning path',
        message: error.message
      });
    }
  },

  /**
   * Update a learning path
   *
   * PUT /api/learning-path/:id
   *
   * Params:
   * - id: Learning path ID
   *
   * Body:
   * {
   *   "name": "Updated Path Name",
   *   "description": "Updated description",
   *   "difficulty": "advanced",
   *   "isActive": true,
   *   "isDefault": false,
   *   ... other fields ...
   * }
   *
   * Response:
   * {
   *   "success": true,
   *   "data": { ... updated learning path ... }
   * }
   */
  update: async function (req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        return res.badRequest({ error: 'id is required' });
      }

      sails.log.info(`[LearningPathController] Updating learning path id=${id}`);

      // Extract topicIds if provided (for updating topics)
      const topicIds = updateData.topicIds;
      delete updateData.topicIds;

      // Remove fields that shouldn't be updated directly
      delete updateData.id;
      delete updateData.createdAt;
      delete updateData.updatedAt;
      delete updateData.topics;

      // Update the learning path basic fields
      const updatedPath = await LearningPath.updateOne({ id })
        .set(updateData);

      if (!updatedPath) {
        return res.notFound({
          error: 'Learning path not found',
          message: `No learning path exists with id=${id}`
        });
      }

      // If topicIds provided, update the topics
      if (topicIds && Array.isArray(topicIds)) {
        // Delete existing topic associations
        await LearningPathTopic.destroy({ pathId: id });

        // Create new associations
        const pathTopicRecords = topicIds.map((topicId, index) => ({
          pathId: id,
          topicId: topicId,
          order: index + 1,
          isOptional: false
        }));

        await LearningPathTopic.createEach(pathTopicRecords);
      }

      // Fetch the updated path with topics
      let path = await LearningPath.findOne({ id })
        .populate('topics', {
          sort: 'order ASC'
        });

      // Populate full topic details
      path = await populatePathTopics(path);

      return res.ok({
        success: true,
        data: path
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in update:', error);
      return res.serverError({
        error: 'Failed to update learning path',
        message: error.message
      });
    }
  },

  /**
   * Delete a learning path
   *
   * DELETE /api/learning-path/:id
   *
   * Params:
   * - id: Learning path ID
   *
   * Response:
   * {
   *   "success": true,
   *   "message": "Learning path deleted successfully"
   * }
   */
  destroy: async function (req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({ error: 'id is required' });
      }

      sails.log.info(`[LearningPathController] Deleting learning path id=${id}`);

      // Check if path exists
      const path = await LearningPath.findOne({ id });

      if (!path) {
        return res.notFound({
          error: 'Learning path not found',
          message: `No learning path exists with id=${id}`
        });
      }

      // Delete associated LearningPathTopic records first
      await LearningPathTopic.destroy({ pathId: id });

      // Delete the learning path
      await LearningPath.destroyOne({ id });

      return res.ok({
        success: true,
        message: 'Learning path deleted successfully'
      });

    } catch (error) {
      sails.log.error('[LearningPathController] Error in destroy:', error);
      return res.serverError({
        error: 'Failed to delete learning path',
        message: error.message
      });
    }
  }

};

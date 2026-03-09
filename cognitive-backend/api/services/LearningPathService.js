/**
 * LearningPathService.js
 *
 * Service for managing learning paths and topic progression.
 * Handles default paths, user-specific path assignment, and topic ordering.
 */

module.exports = {

  /**
   * Get the default learning path for a given grade and subject
   *
   * @param {string} grade - Grade code (e.g., 'GRADE_6', 'UNDERGRAD_YEAR_1')
   * @param {string} subject - Subject name (e.g., 'Math', 'Physics')
   * @returns {Promise<Object|null>} Default learning path with ordered topics, or null if not found
   */
  async getDefaultPath(grade, subject) {
    try {
      if (!grade || typeof grade !== 'string') {
        throw new Error('Invalid grade parameter');
      }
      if (!subject || typeof subject !== 'string') {
        throw new Error('Invalid subject parameter');
      }

      sails.log.info(`[LearningPathService] Fetching default path for grade=${grade}, subject=${subject}`);

      const defaultPath = await LearningPath.findOne({
        grade: grade,
        subject: subject,
        isDefault: true,
        isActive: true
      }).populate('topics', {
        sort: 'order ASC'
      });

      if (!defaultPath) {
        sails.log.warn(`[LearningPathService] No default path found for grade=${grade}, subject=${subject}`);
        return null;
      }

      // Populate the topicId references within topics
      if (defaultPath.topics && defaultPath.topics.length > 0) {
        const populatedTopics = await Promise.all(
          defaultPath.topics.map(async (pathTopic) => {
            const topic = await Topic.findOne({ id: pathTopic.topicId });
            return {
              ...pathTopic,
              topic: topic
            };
          })
        );
        defaultPath.topics = populatedTopics;
      }

      sails.log.info(`[LearningPathService] Found default path: ${defaultPath.name} with ${defaultPath.topics.length} topics`);

      return defaultPath;

    } catch (error) {
      sails.log.error('[LearningPathService] Error in getDefaultPath:', error);
      throw error;
    }
  },

  /**
   * Get or assign a learning path for a user
   * If user-specific path exists, return it. Otherwise, clone the default path.
   *
   * @param {string} userId - User ID
   * @param {string} grade - Grade code
   * @param {string} subject - Subject name
   * @returns {Promise<Object>} User-specific learning path with ordered topics
   */
  async getOrAssignLearningPath(userId, grade, subject) {
    try {
      if (!userId) {
        throw new Error('userId is required');
      }
      if (!grade || typeof grade !== 'string') {
        throw new Error('Invalid grade parameter');
      }
      if (!subject || typeof subject !== 'string') {
        throw new Error('Invalid subject parameter');
      }

      sails.log.info(`[LearningPathService] Getting or assigning path for user=${userId}, grade=${grade}, subject=${subject}`);

      // Step 1: Check if user-specific path already exists
      let userPath = await LearningPath.findOne({
        userId: userId,
        grade: grade,
        subject: subject,
        isActive: true
      }).populate('topics', {
        sort: 'order ASC'
      });

      // Step 2: If exists, populate and return
      if (userPath) {
        sails.log.info(`[LearningPathService] Found existing user path: ${userPath.id}`);

        // Populate the topicId references
        if (userPath.topics && userPath.topics.length > 0) {
          const populatedTopics = await Promise.all(
            userPath.topics.map(async (pathTopic) => {
              const topic = await Topic.findOne({ id: pathTopic.topicId });
              return {
                ...pathTopic,
                topic: topic
              };
            })
          );
          userPath.topics = populatedTopics;
        }

        return userPath;
      }

      // Step 3: Find the default path
      const defaultPath = await this.getDefaultPath(grade, subject);

      if (!defaultPath) {
        throw new Error(`No default learning path found for grade=${grade}, subject=${subject}`);
      }

      // Step 4: Clone the default path for this user
      sails.log.info(`[LearningPathService] Cloning default path for user=${userId}`);

      const newUserPath = await LearningPath.create({
        name: defaultPath.name,
        subject: defaultPath.subject,
        grade: defaultPath.grade,
        stage: defaultPath.stage,
        difficulty: defaultPath.difficulty,
        description: defaultPath.description,
        userId: userId,
        isDefault: false,
        isActive: true
      }).fetch();

      // Step 5: Copy all LearningPathTopic records
      if (defaultPath.topics && defaultPath.topics.length > 0) {
        const topicRecords = defaultPath.topics.map((pathTopic) => ({
          pathId: newUserPath.id,
          topicId: pathTopic.topicId,
          order: pathTopic.order,
          isOptional: pathTopic.isOptional || false
        }));

        await LearningPathTopic.createEach(topicRecords);

        sails.log.info(`[LearningPathService] Copied ${topicRecords.length} topics to new user path`);
      }

      // Fetch the newly created path with populated topics
      userPath = await LearningPath.findOne({
        id: newUserPath.id
      }).populate('topics', {
        sort: 'order ASC'
      });

      // Populate the topicId references
      if (userPath.topics && userPath.topics.length > 0) {
        const populatedTopics = await Promise.all(
          userPath.topics.map(async (pathTopic) => {
            const topic = await Topic.findOne({ id: pathTopic.topicId });
            return {
              ...pathTopic,
              topic: topic
            };
          })
        );
        userPath.topics = populatedTopics;
      }

      sails.log.info(`[LearningPathService] Successfully created user path: ${userPath.id}`);

      return userPath;

    } catch (error) {
      sails.log.error('[LearningPathService] Error in getOrAssignLearningPath:', error);
      throw error;
    }
  },

  /**
   * Get ordered topics for a learning path
   *
   * @param {string} pathId - Learning path ID
   * @returns {Promise<Array>} Ordered list of topics with full topic details
   */
  async getTopicsForPath(pathId) {
    try {
      if (!pathId) {
        throw new Error('pathId is required');
      }

      sails.log.info(`[LearningPathService] Fetching topics for path=${pathId}`);

      const pathTopics = await LearningPathTopic.find({
        pathId: pathId
      })
      .sort('order ASC')
      .populate('topicId');

      sails.log.info(`[LearningPathService] Found ${pathTopics.length} topics for path=${pathId}`);

      return pathTopics;

    } catch (error) {
      sails.log.error('[LearningPathService] Error in getTopicsForPath:', error);
      throw error;
    }
  },

  /**
   * Create a new learning path from a list of topic IDs
   * Admin utility function
   *
   * @param {Object} params - Path creation parameters
   * @param {string} params.name - Name of the learning path
   * @param {string} params.subject - Subject name
   * @param {string} params.grade - Grade code
   * @param {Array<string>} params.topicIds - Array of topic IDs in desired order
   * @param {string} [params.stage] - Optional stage (SCHOOL, UNDERGRAD, etc.)
   * @param {string} [params.difficulty] - Optional difficulty (standard, advanced, expert)
   * @param {string} [params.description] - Optional description
   * @param {boolean} [params.isDefault] - Whether this is a default path (default: false)
   * @returns {Promise<Object>} Created learning path with topics
   */
  async createPathFromTopics({ name, subject, grade, topicIds, stage, difficulty, description, isDefault = false }) {
    try {
      if (!name || typeof name !== 'string') {
        throw new Error('name is required and must be a string');
      }
      if (!subject || typeof subject !== 'string') {
        throw new Error('subject is required and must be a string');
      }
      if (!grade || typeof grade !== 'string') {
        throw new Error('grade is required and must be a string');
      }
      if (!Array.isArray(topicIds) || topicIds.length === 0) {
        throw new Error('topicIds must be a non-empty array');
      }

      sails.log.info(`[LearningPathService] Creating new path: ${name} for ${grade} ${subject}`);

      // Step 1: Validate that all topics exist
      const topics = await Topic.find({ id: topicIds });
      if (topics.length !== topicIds.length) {
        throw new Error('One or more topic IDs are invalid');
      }

      // Step 2: Create the learning path
      const newPath = await LearningPath.create({
        name: name,
        subject: subject,
        grade: grade,
        stage: stage || null,
        difficulty: difficulty || 'standard',
        description: description || null,
        isDefault: isDefault,
        isActive: true
      }).fetch();

      // Step 3: Create LearningPathTopic entries with sequential order
      const pathTopicRecords = topicIds.map((topicId, index) => ({
        pathId: newPath.id,
        topicId: topicId,
        order: index + 1,
        isOptional: false
      }));

      await LearningPathTopic.createEach(pathTopicRecords);

      sails.log.info(`[LearningPathService] Created path ${newPath.id} with ${pathTopicRecords.length} topics`);

      // Fetch and return the complete path with topics
      const completePath = await LearningPath.findOne({
        id: newPath.id
      }).populate('topics', {
        sort: 'order ASC'
      });

      // Populate the topicId references
      if (completePath.topics && completePath.topics.length > 0) {
        const populatedTopics = await Promise.all(
          completePath.topics.map(async (pathTopic) => {
            const topic = await Topic.findOne({ id: pathTopic.topicId });
            return {
              ...pathTopic,
              topic: topic
            };
          })
        );
        completePath.topics = populatedTopics;
      }

      return completePath;

    } catch (error) {
      sails.log.error('[LearningPathService] Error in createPathFromTopics:', error);
      throw error;
    }
  },

  /**
   * Update the order of topics in a learning path
   *
   * @param {string} pathId - Learning path ID
   * @param {Array<Object>} topicOrders - Array of { topicId, order } objects
   * @returns {Promise<Object>} Updated learning path with reordered topics
   */
  async updateTopicOrder(pathId, topicOrders) {
    try {
      if (!pathId) {
        throw new Error('pathId is required');
      }
      if (!Array.isArray(topicOrders) || topicOrders.length === 0) {
        throw new Error('topicOrders must be a non-empty array');
      }

      sails.log.info(`[LearningPathService] Updating topic order for path=${pathId}`);

      // Validate structure of topicOrders
      for (const item of topicOrders) {
        if (!item.topicId || typeof item.order !== 'number') {
          throw new Error('Each topicOrder item must have topicId and order (number)');
        }
      }

      // Verify the path exists
      const path = await LearningPath.findOne({ id: pathId });
      if (!path) {
        throw new Error(`Learning path not found: ${pathId}`);
      }

      // Update each topic's order
      const updatePromises = topicOrders.map(async ({ topicId, order }) => {
        const pathTopic = await LearningPathTopic.findOne({
          pathId: pathId,
          topicId: topicId
        });

        if (!pathTopic) {
          sails.log.warn(`[LearningPathService] Topic ${topicId} not found in path ${pathId}, skipping`);
          return null;
        }

        return await LearningPathTopic.updateOne({
          id: pathTopic.id
        }).set({
          order: order
        });
      });

      await Promise.all(updatePromises);

      sails.log.info(`[LearningPathService] Updated order for ${topicOrders.length} topics in path=${pathId}`);

      // Fetch and return the updated path with topics
      const updatedPath = await LearningPath.findOne({
        id: pathId
      }).populate('topics', {
        sort: 'order ASC'
      });

      // Populate the topicId references
      if (updatedPath.topics && updatedPath.topics.length > 0) {
        const populatedTopics = await Promise.all(
          updatedPath.topics.map(async (pathTopic) => {
            const topic = await Topic.findOne({ id: pathTopic.topicId });
            return {
              ...pathTopic,
              topic: topic
            };
          })
        );
        updatedPath.topics = populatedTopics;
      }

      return updatedPath;

    } catch (error) {
      sails.log.error('[LearningPathService] Error in updateTopicOrder:', error);
      throw error;
    }
  }

};

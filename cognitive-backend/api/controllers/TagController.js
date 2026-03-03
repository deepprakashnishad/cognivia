/**
 * TagController
 *
 * @description :: Server-side actions for handling incoming requests related to tags.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  /**
   * Create a new tag
   * POST /api/tags
   */
  create: async function(req, res) {
    try {
      const { name, category, description, color } = req.body;

      // Validation
      if (!name || !category) {
        return res.badRequest({
          error: 'Name and category are required',
        });
      }

      // Normalize name for duplicate checking
      const normalizedName = name.toLowerCase().trim();

      // Check if tag already exists in this category (including inactive ones)
      const existingTag = await Tag.findOne({
        normalizedName: normalizedName,
        category: category,
      });

      if (existingTag) {
        // If tag exists but is inactive, reactivate it
        if (!existingTag.isActive) {
          const reactivatedTag = await Tag.updateOne({ id: existingTag.id })
            .set({ 
              isActive: true,
              usageCount: existingTag.usageCount + 1,
              name: name.trim(), // Update name to match new capitalization
            });

          return res.ok({
            message: 'Tag reactivated',
            tag: reactivatedTag,
            isNew: false,
          });
        }

        // Increment usage count for existing active tag
        const updatedTag = await Tag.updateOne({ id: existingTag.id })
          .set({ 
            usageCount: existingTag.usageCount + 1,
            name: name.trim(), // Update name to match new capitalization
          });

        return res.ok({
          message: 'Tag already exists',
          tag: updatedTag,
          isNew: false,
        });
      }

      // Create new tag
      const newTag = await Tag.create({
        name: name.trim(),
        category: category,
        normalizedName: normalizedName,
        description: description || null,
        color: color || null,
        usageCount: 1,
        createdBy: req.user ? req.user.id : null,
      }).fetch();

      return res.ok({
        message: 'Tag created successfully',
        tag: newTag,
        isNew: true,
      });

    } catch (err) {
      sails.log.error('Error creating tag:', err);
      return res.serverError({
        error: 'Failed to create tag',
        details: err.message,
      });
    }
  },

  /**
   * Search tags by name and category
   * GET /api/tags/search
   */
  search: async function(req, res) {
    try {
      const { query, category, limit = 10 } = req.query;

      // Validation
      if (!query || query.length < 3) {
        return res.ok({
          tags: [],
          message: 'Query must be at least 3 characters',
        });
      }

      if (!category) {
        return res.badRequest({
          error: 'Category is required',
        });
      }

      // Build search criteria
      const criteria = {
        category: category,
        isActive: true,
        normalizedName: {
          contains: query.toLowerCase().trim(),
        },
      };

      // Search tags
      const tags = await Tag.find({
        where: criteria,
        limit: parseInt(limit),
        sort: 'usageCount DESC', // Most used tags first
      });

      return res.ok({
        tags: tags,
        count: tags.length,
      });

    } catch (err) {
      sails.log.error('Error searching tags:', err);
      return res.serverError({
        error: 'Failed to search tags',
        details: err.message,
      });
    }
  },

  /**
   * Get all tags by category
   * GET /api/tags/category/:category
   */
  getByCategory: async function(req, res) {
    try {
      const { category } = req.params;
      const { limit = 50, sort = 'usageCount DESC' } = req.query;

      if (!category) {
        return res.badRequest({
          error: 'Category is required',
        });
      }

      const tags = await Tag.find({
        where: {
          category: category,
          isActive: true,
        },
        limit: parseInt(limit),
        sort: sort,
      });

      return res.ok({
        tags: tags,
        count: tags.length,
        category: category,
      });

    } catch (err) {
      sails.log.error('Error fetching tags by category:', err);
      return res.serverError({
        error: 'Failed to fetch tags',
        details: err.message,
      });
    }
  },

  /**
   * Delete a tag
   * DELETE /api/tags/:id
   */
  destroy: async function(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Tag ID is required',
        });
      }

      // Soft delete - mark as inactive instead of removing
      const deletedTag = await Tag.updateOne({ id: id })
        .set({ isActive: false });

      if (!deletedTag) {
        return res.notFound({
          error: 'Tag not found',
        });
      }

      return res.ok({
        message: 'Tag deleted successfully',
        tag: deletedTag,
      });

    } catch (err) {
      sails.log.error('Error deleting tag:', err);
      return res.serverError({
        error: 'Failed to delete tag',
        details: err.message,
      });
    }
  },

  /**
   * Increment usage count for a tag
   * POST /api/tags/:id/increment
   */
  incrementUsage: async function(req, res) {
    try {
      const { id } = req.params;

      const tag = await Tag.findOne({ id: id });

      if (!tag) {
        return res.notFound({
          error: 'Tag not found',
        });
      }

      const updatedTag = await Tag.updateOne({ id: id })
        .set({ usageCount: tag.usageCount + 1 });

      return res.ok({
        message: 'Usage count incremented',
        tag: updatedTag,
      });

    } catch (err) {
      sails.log.error('Error incrementing tag usage:', err);
      return res.serverError({
        error: 'Failed to increment usage',
        details: err.message,
      });
    }
  },

  /**
   * Get tag statistics
   * GET /api/tags/stats
   */
  stats: async function(req, res) {
    try {
      const { category } = req.query;

      const criteria = { isActive: true };
      if (category) {
        criteria.category = category;
      }

      const totalTags = await Tag.count(criteria);

      const topTags = await Tag.find({
        where: criteria,
        limit: 10,
        sort: 'usageCount DESC',
      });

      // Get categories
      const allTags = await Tag.find({ where: { isActive: true } });
      const categories = [...new Set(allTags.map(t => t.category))];

      return res.ok({
        totalTags: totalTags,
        topTags: topTags,
        categories: categories,
      });

    } catch (err) {
      sails.log.error('Error fetching tag stats:', err);
      return res.serverError({
        error: 'Failed to fetch stats',
        details: err.message,
      });
    }
  },
};

/**
 * GenerateCurriculumController.js
 *
 * Admin controller for triggering AI curriculum generation.
 *
 * DESIGN PRINCIPLES:
 * - Thin controller (delegates to CurriculumGenerationService)
 * - Admin-only access (enforced by policy)
 * - Proper error handling (400/404/500)
 * - JSON responses with summary data
 *
 * ROUTE CONFIGURATION:
 * POST /api/admin/curriculum/generate
 * Policies: isAuthenticated, isAdmin
 *
 * REQUEST BODY:
 * {
 *   topicSlug: string (required),
 *   board: string (optional - CBSE/ICSE/IB/STATE),
 *   regenerate: boolean (optional - overwrite approved)
 * }
 *
 * RESPONSE:
 * {
 *   success: true,
 *   message: string,
 *   summary: {
 *     topic: string,
 *     board: string,
 *     processed: number,
 *     skipped: number,
 *     failed: number,
 *     gradesProcessed: string[]
 *   }
 * }
 *
 * @description :: Admin controller for AI curriculum generation
 */

'use strict';

module.exports = {

  /**
   * Generate curriculum for a topic using AI.
   *
   * POST /api/admin/curriculum/generate
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  generate: async function(req, res) {
    try {
      // Extract and validate parameters
      const { topicSlug, board, regenerate } = req.body;

      if (!topicSlug) {
        return res.badRequest({
          success: false,
          message: 'topicSlug is required',
        });
      }

      // Validate board (if provided)
      if (board) {
        const VALID_BOARDS = ['CBSE', 'ICSE', 'IB', 'STATE'];
        if (!VALID_BOARDS.includes(board)) {
          return res.badRequest({
            success: false,
            message: `Invalid board: ${board}. Valid options: ${VALID_BOARDS.join(', ')}`,
          });
        }
      }

      sails.log.info(
        `[GenerateCurriculumController] Starting generation for topic: ${topicSlug}, board: ${board || 'default'}`
      );

      // Delegate to service
      const summary = await sails.services.curriculumgenerationservice.generateForTopic({
        topicSlug,
        board: board || null,
        regenerate: regenerate || false,
      });

      console.log('Generation summary:', summary);

      // Success response
      return res.ok({
        success: true,
        message: `Curriculum generation completed for topic: ${summary.topic}`,
        summary: {
          topic: summary.topic,
          board: summary.board,
          processed: summary.processed,
          skipped: summary.skipped,
          failed: summary.failed,
          gradesProcessed: summary.gradesProcessed || [],
        },
      });

    } catch (error) {
      sails.log.error('[GenerateCurriculumController] Generation failed:', error);

      // Handle validation errors (missing required variables)
      if (error.code === 'VALIDATION_ERROR') {
        return res.badRequest({
          success: false,
          message: 'Cannot generate curriculum due to validation errors',
          error: error.message,
          details: error.details || undefined,
          note: 'AI call was prevented due to missing or invalid required data',
        });
      }

      // Handle specific error types
      if (error.message && error.message.includes('Topic not found')) {
        return res.notFound({
          success: false,
          message: error.message,
        });
      }

      if (error.message && error.message.includes('Validation failed')) {
        return res.badRequest({
          success: false,
          message: error.message,
        });
      }

      // Generic server error - always include the error message for debugging
      return res.serverError({
        success: false,
        message: error.message || 'Curriculum generation failed',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  },

  /**
   * Get generation status (optional endpoint for monitoring).
   *
   * GET /api/admin/curriculum/status/:topicSlug
   *
   * @param {Object} req
   * @param {Object} res
   */
  status: async function(req, res) {
    try {
      const { topicSlug } = req.params;
      const { board } = req.query;

      if (!topicSlug) {
        return res.badRequest({
          success: false,
          message: 'topicSlug is required',
        });
      }

      // Find topic
      const topic = await Topic.findOne({ slug: topicSlug });
      if (!topic) {
        return res.notFound({
          success: false,
          message: `Topic not found: ${topicSlug}`,
        });
      }

      // Get all skill matrices for this topic
      const query = {
        topic: topic.id,
        generatedBy: 'ai',
      };

      if (board) {
        query.board = board;
      }

      const skillMatrices = await SkillMatrix.find(query).sort('gradeOrder ASC');

      // Aggregate status
      const status = {
        topic: topic.name,
        board: board || null,
        total: skillMatrices.length,
        byStatus: {
          draft: skillMatrices.filter(sm => sm.reviewStatus === 'draft').length,
          pending: skillMatrices.filter(sm => sm.reviewStatus === 'pending').length,
          approved: skillMatrices.filter(sm => sm.reviewStatus === 'approved').length,
          rejected: skillMatrices.filter(sm => sm.reviewStatus === 'rejected').length,
        },
        grades: skillMatrices.map(sm => ({
          grade: sm.grade,
          gradeOrder: sm.gradeOrder,
          reviewStatus: sm.reviewStatus,
          version: sm.version,
          isActive: sm.isActive,
          createdAt: sm.createdAt,
        })),
      };

      return res.ok({
        success: true,
        status,
      });

    } catch (error) {
      sails.log.error('[GenerateCurriculumController] Status check failed:', error);

      return res.serverError({
        success: false,
        message: 'Failed to retrieve generation status',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

};

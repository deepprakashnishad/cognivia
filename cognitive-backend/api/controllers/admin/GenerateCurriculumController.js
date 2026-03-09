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
 * 
 * 1. POST /api/admin/curriculum/generate
 *    - Generate curriculum for a topic (new or all grades)
 *    - Request body: { topicSlug, grades?, board?, regenerate? }
 * 
 * 2. POST /api/admin/curriculum/regenerate
 *    - Regenerate curriculum for existing skill matrix
 *    - Request body: { skillMatrixId }
 * 
 * 3. GET /api/admin/curriculum/status/:topicSlug
 *    - Get generation status for a topic
 *    - Query params: { board? }
 *
 * Policies: isAuthenticated, isAdmin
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
      const { topicSlug, board, regenerate=false, grades = [] } = req.body;

      if (!topicSlug) {
        return res.badRequest({
          success: false,
          message: 'topicSlug is required',
        });
      }

      // Validate board (if provided)
      // if (board) {
      //   const VALID_BOARDS = ['CBSE', 'ICSE', 'IB', 'STATE'];
      //   if (!VALID_BOARDS.includes(board)) {
      //     return res.badRequest({
      //       success: false,
      //       message: `Invalid board: ${board}. Valid options: ${VALID_BOARDS.join(', ')}`,
      //     });
      //   }
      // }

      sails.log.info(
        `[GenerateCurriculumController] Starting generation for topic: ${topicSlug}, board: ${board || 'default'}, grades: ${grades.length > 0 ? grades.join(', ') : 'all'}`
      );

      // Delegate to service
      const summary = await sails.services.curriculumgenerationservice.generateForTopic({
        topicSlug,
        grades: grades || [],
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

  /**
   * Regenerate curriculum for an existing skill matrix.
   *
   * POST /api/admin/curriculum/regenerate
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   */
  regenerate: async function(req, res) {
    try {
      const { skillMatrixId } = req.body;

      if (!skillMatrixId) {
        return res.badRequest({
          success: false,
          message: 'skillMatrixId is required',
        });
      }

      sails.log.info(
        `[GenerateCurriculumController] Starting regeneration for skill matrix: ${skillMatrixId}`
      );

      // Delegate to service
      const result = await sails.services.curriculumgenerationservice.regenerateSkillMatrix({
        skillMatrixId,
      });

      console.log('Regeneration result:', result);

      // Check if regeneration was successful
      if (!result.success) {
        return res.badRequest({
          success: false,
          message: result.message || 'Topic not applicable for this grade',
          reason: result.reason,
        });
      }

      // Success response
      return res.ok({
        success: true,
        message: `Curriculum regenerated successfully for grade ${result.gradeCode}`,
        data: {
          skillMatrixId: result.skillMatrixId,
          gradeCode: result.gradeCode,
          subTopicsCreated: result.subTopicsCreated,
          updated: result.updated,
        },
      });

    } catch (error) {
      sails.log.error('[GenerateCurriculumController] Regeneration failed:', error);

      // Handle validation errors
      if (error.code === 'VALIDATION_ERROR') {
        return res.badRequest({
          success: false,
          message: 'Cannot regenerate curriculum due to validation errors',
          error: error.message,
          note: 'AI call was prevented due to missing or invalid required data',
        });
      }

      // Handle not found errors
      if (error.message && (error.message.includes('not found') || error.message.includes('Not found'))) {
        return res.notFound({
          success: false,
          message: error.message,
        });
      }

      // Generic server error
      return res.serverError({
        success: false,
        message: error.message || 'Curriculum regeneration failed',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  },

};

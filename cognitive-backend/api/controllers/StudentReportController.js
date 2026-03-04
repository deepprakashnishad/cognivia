/**
 * StudentReportController.js
 *
 * REST API endpoints for read-only student skill reporting.
 *
 * ARCHITECTURE PRINCIPLES:
 * - No business logic in controller (delegates to service)
 * - Read-only endpoints only (GET requests)
 * - Proper validation and error handling
 * - Clean JSON responses
 * - Appropriate HTTP status codes
 *
 * ENDPOINTS:
 * - GET /api/report/skill/:id         - Single skill report
 * - GET /api/report/topic/:studentId/:topicId - Topic report
 * - GET /api/report/student/:studentId - Overall student report
 *
 * @description :: Controller for student skill reporting endpoints
 */

'use strict';

const StudentReportService = require('../services/reporting/StudentReportService');

module.exports = {

  /**
   * Get enriched report for a single skill.
   *
   * GET /api/report/skill/:id
   *
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   * @returns {Promise<void>}
   */
  getSkillReport: async function(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.badRequest({
          error: 'Missing required parameter: id',
        });
      }

      const report = await StudentReportService.getStudentTopicSkillReport(id);

      return res.ok(report);

    } catch (error) {
      // Check for not found errors
      if (error.message && error.message.includes('not found')) {
        return res.notFound({
          error: error.message,
        });
      }

      sails.log.error('[StudentReportController.getSkillReport] Error:', error);
      return res.serverError({
        error: 'Failed to fetch skill report',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * Get aggregated topic report for a student.
   *
   * GET /api/report/topic/:studentId/:topicId
   *
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   * @returns {Promise<void>}
   */
  getTopicReport: async function(req, res) {
    try {
      const { studentId, topicId } = req.params;

      if (!studentId || !topicId) {
        return res.badRequest({
          error: 'Missing required parameters: studentId and/or topicId',
        });
      }

      const report = await StudentReportService.getStudentTopicReport(
        studentId,
        topicId
      );

      return res.ok(report);

    } catch (error) {
      sails.log.error('[StudentReportController.getTopicReport] Error:', error);
      return res.serverError({
        error: 'Failed to fetch topic report',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * Get overall student report across all topics.
   *
   * GET /api/report/student/:studentId
   *
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   * @returns {Promise<void>}
   */
  getStudentReport: async function(req, res) {
    try {
      const { studentId } = req.params;

      if (!studentId) {
        return res.badRequest({
          error: 'Missing required parameter: studentId',
        });
      }

      const report = await StudentReportService.getStudentOverallReport(studentId);

      return res.ok(report);

    } catch (error) {
      sails.log.error('[StudentReportController.getStudentReport] Error:', error);
      return res.serverError({
        error: 'Failed to fetch student report',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

};

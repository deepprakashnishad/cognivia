/**
 * AiEvaluationLogService.js
 *
 * Structured audit logging for every AI evaluation call.
 *
 * DESIGN PRINCIPLES:
 * - Fire-and-forget: callers do NOT await this service.
 * - Failures here NEVER propagate to the evaluation pipeline.
 * - Every method internally catches all errors and logs them as warnings.
 * - Stores both the raw LLM response and the parsed evaluation result,
 *   or the parsing error when parsing fails — so no grading decision is ever lost.
 *
 * USAGE:
 *   // Non-blocking — call without await
 *   AiEvaluationLogService.log({ ... });
 *
 * @description :: Append-only AI evaluation audit logging service
 */

module.exports = {

  /**
   * Write one AI evaluation log entry.
   *
   * This method is intentionally fire-and-forget: it catches all errors
   * internally and never rejects.  Callers should NOT await it.
   *
   * @param {Object} params
   * @param {string} params.attemptId         - AnswerSnapshot ID (the attempt)
   * @param {string} params.studentId         - Student user ID
   * @param {string} params.questionId        - Question ID
   * @param {number|null} params.difficultyScore      - Question difficulty level (1-60), nullable
   * @param {Object|null} params.resolvedConstraints  - Adaptive constraints used, nullable
   * @param {string} params.promptVersion     - Prompt template name + version, e.g. "response_evaluation_subjective_1.0"
   * @param {string} params.modelName         - AI model name used, e.g. "gpt-4o"
   * @param {Object} params.inputPayload      - { question, studentAnswer }
   * @param {*}      params.aiRawResponse     - Exact value returned by the LLM before any parsing
   * @param {Object|null} params.parsedEvaluation     - Structured evaluation result, null if parsing failed
   * @param {string|null} params.parsingError          - Error message if parsing failed, otherwise null
   *
   * @returns {Promise<void>} - Always resolves, never rejects
   */
  log: async function(params) {
    try {
      this._validateRequiredFields(params);

      await AiEvaluationLog.create({
        attemptId:            params.attemptId,
        studentId:            params.studentId,
        questionId:           params.questionId,
        timestamp:            new Date().toISOString(),
        difficultyScore:      params.difficultyScore  ?? null,
        resolvedConstraints:  params.resolvedConstraints ?? null,
        promptVersion:        params.promptVersion,
        modelName:            params.modelName,
        inputPayload:         params.inputPayload,
        aiRawResponse:        params.aiRawResponse,
        parsedEvaluation:     params.parsedEvaluation  ?? null,
        parsingError:         params.parsingError      ?? null,
      });

      sails.log.verbose(
        `AiEvaluationLogService: logged evaluation for attempt ${params.attemptId}` +
        (params.parsingError ? ` [PARSE ERROR: ${params.parsingError}]` : '')
      );

    } catch (err) {
      // Logging must never crash the evaluation pipeline.
      // Downgrade to a warning so the error is visible in logs without
      // propagating to the caller.
      sails.log.warn(
        `AiEvaluationLogService.log failed (non-critical) for attempt ${params.attemptId || 'unknown'}:`,
        err.message || err
      );
    }
  },

  // ========================================================================
  // PRIVATE HELPERS
  // ========================================================================

  /**
   * Lightweight required-field guard.
   * Throws synchronously so the error is caught by the outer try/catch above
   * and recorded as a warning — never propagated to callers.
   *
   * @private
   */
  _validateRequiredFields: function(params) {
    const required = ['attemptId', 'studentId', 'questionId', 'promptVersion', 'modelName', 'inputPayload', 'aiRawResponse'];
    const missing = required.filter(key => params[key] === undefined || params[key] === null || params[key] === '');

    if (missing.length > 0) {
      throw new Error(`AiEvaluationLogService: missing required fields: ${missing.join(', ')}`);
    }
  },

};

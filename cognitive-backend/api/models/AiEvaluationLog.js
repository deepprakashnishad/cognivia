/**
 * AiEvaluationLog.js
 *
 * Structured audit log for every AI evaluation call made during student assessment.
 *
 * KEY PRINCIPLES:
 * - Immutable append-only audit trail (never update, never delete)
 * - Stores both raw LLM output and parsed structured result for full reproducibility
 * - Captures parsing errors when they occur so no grading decision is ever lost
 * - Linked to the specific attempt (AnswerSnapshot), student, and question
 *
 * PURPOSE:
 * - Full reproducibility of every AI grading decision
 * - Regression testing when prompt or model changes
 * - Model behaviour tracking over time
 * - Debugging parse failures without re-running inference
 *
 * CONSTITUTIONAL PRINCIPLE:
 * AiEvaluationLog is AUDIT DATA — a verbatim record of what the LLM returned.
 * Does NOT contain business logic or derived scores (those live in ResponseEvaluation).
 * Does NOT replace ResponseEvaluation — it supplements it with raw traceability.
 *
 * @description :: Append-only AI evaluation audit log
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'ai_evaluation_logs',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Attempt ID
     *
     * The AnswerSnapshot ID that triggered this evaluation.
     * One attempt produces exactly one AI evaluation log entry.
     */
    attemptId: {
      type: 'string',
      required: true,
      columnName: 'attempt_id',
    },

    /**
     * Student ID
     *
     * Links to Student/AppUser model.
     * Denormalised for query performance.
     */
    studentId: {
      type: 'string',
      required: true,
      columnName: 'student_id',
    },

    /**
     * Question ID
     *
     * Links to Question model.
     * Denormalised for query performance.
     */
    questionId: {
      type: 'string',
      required: true,
      columnName: 'question_id',
    },

    /**
     * Timestamp
     *
     * When this log entry was created (start of AI call).
     * Stored as ISO-8601 string for readability in audit queries.
     */
    timestamp: {
      type: 'ref',
      columnType: 'datetime',
      required: true,
    },

    //  ╔═╗╦  ╦╔═╗╦  ╦ ╦╔═╗╔╦╗╦╔═╗╔╗╔  ╔═╗╔═╗╔╗╔╔╦╗╔═╗═╗ ╦╔╦╗
    //  ║╣ ╚╗╔╝╠═╣║  ║ ║╠═╣ ║ ║║ ║║║║  ║  ║ ║║║║ ║ ║╣ ╔╩╦╝ ║
    //  ╚═╝ ╚╝ ╩ ╩╩═╝╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝  ╚═╝╚═╝╝╚╝ ╩ ╚═╝╩ ╚═ ╩

    /**
     * Difficulty score
     *
     * The question's difficulty level at the time of evaluation.
     * Copied from Question.difficultyLevel (1–60 scale) so the log is
     * self-contained and survives future question edits.
     */
    difficultyScore: {
      type: 'number',
      allowNull: true,
      columnName: 'difficulty_score',
    },

    /**
     * Resolved constraints (JSON)
     *
     * The adaptive-selection constraints that were active when this question
     * was assigned to the student (e.g. topic filters, target grade, skill
     * requirements). Populated by the adaptive scenario pipeline when available.
     *
     * Nullable — not all evaluations originate from adaptive selection.
     */
    resolvedConstraints: {
      type: 'json',
      columnName: 'resolved_constraints',
    },

    //  ╔╦╗╔═╗╔╦╗╔═╗╦    ╔═╗╔╗╔╔╦╗  ╦  ╦╔╗╔╔═╗╔═╗
    //  ║║║║ ║ ║║║╣ ║    ╠═╣║║║ ║║  ║  ║║║║║╣ ╚═╗
    //  ╩ ╩╚═╝═╩╝╚═╝╩═╝  ╩ ╩╝╚╝═╩╝  ╩═╝╩╝╚╝╚═╝╚═╝

    /**
     * Prompt version
     *
     * Identifies the exact prompt template and version used for this call.
     * Format: `<templateName>_<version>` — e.g. `response_evaluation_subjective_1.0`
     *
     * Must be manually incremented in the prompt JSON whenever the evaluation
     * prompt changes.  This field is the primary key for prompt regression analysis.
     */
    promptVersion: {
      type: 'string',
      required: true,
      columnName: 'prompt_version',
    },

    /**
     * Model name
     *
     * The AI model identifier used for this call (e.g. `gpt-4o`, `claude-3-5-sonnet`).
     * Captured at call time so model changes are traceable in audit logs.
     */
    modelName: {
      type: 'string',
      required: true,
      columnName: 'model_name',
    },

    //  ╦╔╗╔╔═╗╦ ╦╔╦╗  ╔═╗╔═╗╦ ╦╦  ╔═╗╔═╔╔╦╗
    //  ║║║║╠═╝║ ║ ║   ╠═╝╠═╣╚╦╝║  ║ ║╠═╣ ║║
    //  ╩╝╚╝╩  ╚═╝ ╩   ╩  ╩ ╩ ╩ ╩═╝╚═╝╩ ╩═╩╝

    /**
     * Input payload (JSON)
     *
     * Everything sent to the LLM for this evaluation call.
     * Structure:
     * {
     *   question: {
     *     id, type, problemStatement, correctAnswer, points, difficultyLevel,
     *     assessmentIntent (if present)
     *   },
     *   studentAnswer: <structuredAnswers from AnswerSnapshot.response>
     * }
     *
     * Stored verbatim so any evaluation can be replayed exactly.
     */
    inputPayload: {
      type: 'json',
      required: true,
      columnName: 'input_payload',
    },

    //  ╦  ╦  ╔╦╗  ╦═╗╔═╗╔═╗╔═╔╔═╗╔╗╔╔═╗╔═╗
    //  ║  ║  ║║║  ╠╦╝║╣ ╚═╗╠═╝║ ║║║║╚═╗║╣
    //  ╩═╝╩═╝╩ ╩  ╩╚═╚═╝╚═╝╩  ╚═╝╝╚╝╚═╝╚═╝

    /**
     * AI raw response (JSON)
     *
     * The exact object returned by the LLM before any application-side
     * parsing or transformation.  Always populated after a successful API call,
     * even if subsequent parsing fails.
     *
     * This is the source-of-truth for debugging: if parsedEvaluation differs
     * from what this field contains, the parsing logic has a bug.
     */
    aiRawResponse: {
      type: 'json',
      required: true,
      columnName: 'ai_raw_response',
    },

    /**
     * Parsed evaluation (JSON)
     *
     * Structured evaluation extracted from aiRawResponse after application-side
     * processing.  Null if parsing failed (see parsingError).
     *
     * Typical structure:
     * {
     *   finalScore: <0-100>,
     *   actualPoints: <number>,
     *   isCorrect: <boolean>,
     *   contentEvaluation: { score, requiredPointsCoverage, misconceptionsDetected, justification },
     *   communicationEvaluation: { clarity, structure, coherence, conciseness, overallScore, justification },
     *   strengths: [...],
     *   areasForImprovement: [...],
     *   overallJustification: <string>,
     *   feedback: <string>
     * }
     */
    parsedEvaluation: {
      type: 'json',
      columnName: 'parsed_evaluation',
    },

    /**
     * Parsing error (nullable string)
     *
     * If application-side JSON parsing of the raw AI response failed, the
     * error message is stored here.  parsedEvaluation will be null in this case.
     * Null when parsing succeeded.
     */
    parsingError: {
      type: 'string',
      allowNull: true,
      columnName: 'parsing_error',
    },

  },

};

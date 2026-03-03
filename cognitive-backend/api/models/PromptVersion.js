/**
 * PromptVersion.js
 *
 * Registry of every prompt template version that has been used to make an AI call.
 *
 * KEY PRINCIPLES:
 * - One record per (name, version) pair — created automatically on first use.
 * - Stores the full template content so any past AI call can be reproduced exactly.
 * - A SHA-256 hash of the functional template content (template body + variable
 *   definitions) is stored on creation and verified on every subsequent server start.
 *   If the content has changed but the version string has NOT been bumped, the system
 *   throws a hard error and refuses to proceed — forcing the developer to increment
 *   the version in the prompt JSON file.
 *
 * LIFECYCLE:
 *   1. Developer edits a prompt JSON file.
 *   2. If content changed → developer MUST bump "version" in the JSON.
 *   3. On next server start / first AI call → new (name, version) pair is registered.
 *   4. Old records are never deleted — full version history is preserved.
 *
 * RELATIONSHIP:
 *   AiEvaluationLog.promptVersion  ←→  PromptVersion.name + '_' + PromptVersion.version
 *   (natural string key — no FK needed since both fields are indexed together)
 *
 * @description :: Registry of AI prompt template versions with content integrity check
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'prompt_versions',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Template name
     *
     * Matches the JSON file name without extension and the `name` field inside
     * the JSON (e.g. `response_evaluation_subjective`).
     * Together with `version` this forms the natural unique key.
     */
    name: {
      type: 'string',
      required: true,
    },

    /**
     * Version string
     *
     * Taken verbatim from the `"version"` field in the prompt JSON file.
     * Must be manually incremented whenever the functional content of the
     * prompt changes (template body or variable definitions).
     *
     * Convention: semantic string, e.g. `"1.0"`, `"1.1"`, `"2.0"`.
     */
    version: {
      type: 'string',
      required: true,
    },

    /**
     * Template content hash (SHA-256)
     *
     * Hash of the functional content: `JSON.stringify({ template, variables })`
     * where `template` and `variables` come from the prompt JSON.
     *
     * Computed once on creation and re-verified on every server start before
     * any AI call is made.  A mismatch between the on-disk file and this stored
     * hash — when the version string has NOT changed — is a fatal error.
     *
     * Using SHA-256 hex (64 chars).
     */
    templateHash: {
      type: 'string',
      required: true,
      columnName: 'template_hash',
    },

    /**
     * Full template content (JSON)
     *
     * The complete parsed prompt JSON object as it existed when this version
     * was first registered.  Stored verbatim so any past evaluation can be
     * reproduced without touching the file system.
     *
     * Includes: name, version, description, author, variables, template (body).
     */
    templateContent: {
      type: 'json',
      required: true,
      columnName: 'template_content',
    },

    //  ╔╦╗╔═╔╦╗╔═╗╔╦╗╔═╗╔╦╗╔═╗
    //  ║║║║╣  ║ ╠═╣ ║║╠═╣ ║ ╠═╣
    //  ╩ ╩╚═╝ ╩ ╩ ╩═╩╝╩ ╩ ╩ ╩ ╩

    /**
     * Description
     *
     * Human-readable description copied from the prompt JSON `"description"` field.
     * Nullable — not all prompt files include a description.
     */
    description: {
      type: 'string',
      allowNull: true,
    },

    /**
     * Author
     *
     * Copied from the prompt JSON `"author"` field.
     * Nullable — not all prompt files include an author.
     */
    author: {
      type: 'string',
      allowNull: true,
    },

    /**
     * Registered at
     *
     * Timestamp when this (name, version) pair was first seen and written to
     * the database.  ISO-8601 string for readable audit queries.
     */
    registeredAt: {
      type: 'ref',
      columnType: 'datetime',
      required: true,
      columnName: 'registered_at',
    },

  },

};

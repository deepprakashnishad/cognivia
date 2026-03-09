/**
 * aiService.js
 * 
 * Centralized AI Service for Prompt Building and AI Model Calls
 * 
 * FEATURES:
 * - Template-based prompt system with variable replacement
 * - Support for multiple AI providers (OpenAI, Claude, etc.)
 * - Automatic validation of required variables
 * - Type checking and default values
 * - Caching for performance
 * - Token estimation
 * - Error handling with retries
 * 
 * USAGE:
 * const prompt = await aiService.buildPrompt('assessment_generation', {...});
 * const result = await aiService.callAI(prompt, { model: 'gpt-4' });
 * 
 * OR use convenience methods:
 * const problems = await aiService.generateAssessmentProblem({...});
 */

const axios = require('axios');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Handlebars = require('handlebars');

// Simple in-memory cache
const promptCache = new Map();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

// Process-lifetime guard: tracks (name@version) pairs already verified this run.
// Avoids a DB round-trip on every AI call after the first.
const _verifiedPromptVersions = new Set();

module.exports = {

  // ========================================================================
  // CORE METHODS
  // ========================================================================

  /**
   * Build a prompt from a template with variable replacement
   * 
   * @param {String} templateName - Name of the prompt template
   * @param {Object} variables - Variables to inject into template
   * @returns {Promise<String>} - Built prompt string
   * 
   * @example
   * const prompt = await aiService.buildPrompt('assessment_generation', {
   *   domain: 'JavaScript',
   *   questionCount: 5,
   *   experienceLevel: 'intermediate'
   * });
   */
  buildPrompt: async function(templateName, variables = {}) {
    try {
      // Load template
      const template = await this._loadTemplate(templateName);

      // Guard: register new version or detect stale content before any AI call
      await this._ensurePromptVersionRegistered(template);

      // Validate variables
      this.validatePromptVariables(template, variables);
      
      // Apply defaults
      const mergedVars = this._applyDefaults(template, variables);
      
      // Replace variables in template
      const prompt = this._replaceVariables(template.template, mergedVars);
      
      return prompt;
      
    } catch (error) {
      sails.log.error(`Error building prompt '${templateName}':`, error);
      
      // Preserve validation errors with better context
      if (error.code === 'VALIDATION_ERROR') {
        const validationError = new Error(
          `Cannot generate AI prompt for '${templateName}'. ${error.message}`
        );
        validationError.code = 'VALIDATION_ERROR';
        validationError.details = error.details;
        throw validationError;
      }
      
      throw new Error(`Failed to build prompt '${templateName}': ${error.message}`);
    }
  },

  /**
   * Call AI with a prompt
   * 
   * @param {String} prompt - The prompt string
   * @param {Object} options - AI call options
   * @returns {Promise<Object>} - AI response
   * 
   * @example
   * const response = await aiService.callAI(prompt, {
   *   model: 'gpt-4',
   *   temperature: 0.7,
   *   maxTokens: 2000
   * });
   */
  callAI: async function(prompt, options = {}) {
    const provider = options.provider || 'openai';
    
    try {
      // Use aiProvider abstraction
      const response = await aiProvider.call(provider, prompt, options);
      
      // Log usage for analytics
      await this._logUsage(prompt, response, options);
      
      return response;
      
    } catch (error) {
      sails.log.error('AI call failed:', error);
      
      // Retry logic
      if (options.retry !== false && (!options.retryCount || options.retryCount < 3)) {
        sails.log.info('Retrying AI call...');
        await this._delay(1000 * (options.retryCount || 1));
        return this.callAI(prompt, { ...options, retryCount: (options.retryCount || 0) + 1 });
      }
      
      throw error;
    }
  },

  // ========================================================================
  // USE CASE SPECIFIC METHODS
  // ========================================================================

  /**
   * Generate assessment problems
   * 
   * @param {Object} context - Assessment context
   * @returns {Promise<Array>} - Generated problems
   * 
   * @example
   * const problems = await aiService.generateAssessmentProblem({
   *   domain: 'JavaScript',
   *   experienceLevel: 'intermediate',
   *   targetRole: 'Frontend Developer',
   *   questionCount: 5,
   *   skills: ['closures', 'async/await']
   * });
   */
  generateAssessmentProblem: async function(context) {
    try {
      // Build prompt
      const prompt = await this.buildPrompt('assessment_generation', context);
      
      // Call AI
      const response = await this.callAI(prompt, {
        model: context.model || 'gpt-4',
        temperature: 0.7,
        maxTokens: 3000,
        responseFormat: 'json'
      });
      
      // Parse response
      const problems = this._parseProblemsResponse(response);
      
      return problems;
      
    } catch (error) {
      sails.log.error('Error generating assessment problems:', error);
      throw error;
    }
  },

  /**
   * Evaluate a solution
   * 
   * @param {Object} solution - User's solution
   * @param {Object} problem - Problem statement
   * @returns {Promise<Object>} - Evaluation result
   */
  evaluateSolution: async function(solution, problem) {
    try {
      const prompt = await this.buildPrompt('solution_evaluation', {
        problemStatement: problem.problemStatement,
        problemType: problem.problemType,
        expectedSkills: problem.expectedSkills,
        userSolution: solution.solutionText,
        experienceLevel: solution.user?.experienceLevel || 'intermediate'
      });
      
      const response = await this.callAI(prompt, {
        model: 'gpt-4',
        temperature: 0.3, // Lower temperature for consistency
        maxTokens: 2000,
        responseFormat: 'json'
      });
      
      return this._parseEvaluationResponse(response);
      
    } catch (error) {
      sails.log.error('Error evaluating solution:', error);
      throw error;
    }
  },

  /**
   * Generate feedback for assessment result
   * 
   * @param {Object} assessmentResult - Assessment results
   * @returns {Promise<Object>} - Generated feedback
   */
  generateFeedback: async function(assessmentResult) {
    try {
      const prompt = await this.buildPrompt('feedback_generation', {
        score: assessmentResult.score,
        correctAnswers: assessmentResult.correctAnswers,
        totalQuestions: assessmentResult.totalQuestions,
        weakAreas: assessmentResult.weakAreas || [],
        strongAreas: assessmentResult.strongAreas || [],
        timeSpent: assessmentResult.timeSpent,
        userLevel: assessmentResult.userLevel
      });
      
      const response = await this.callAI(prompt, {
        model: 'gpt-4',
        temperature: 0.8, // Higher for creative feedback
        maxTokens: 1500
      });
      
      return this._parseFeedbackResponse(response);
      
    } catch (error) {
      sails.log.error('Error generating feedback:', error);
      throw error;
    }
  },

  // ========================================================================
  // UTILITY METHODS
  // ========================================================================

  /**
   * Validate prompt variables against template requirements
   * 
   * @param {Object} template - Prompt template object
   * @param {Object} variables - Variables to validate
   * @throws {Error} - If validation fails with user-friendly message
   */
  validatePromptVariables: function(template, variables) {
    if (!template.variables) return;
    
    const errors = [];
    const missingRequired = [];
    const typeErrors = [];
    const enumErrors = [];
    
    // Check required variables
    for (const [varName, varConfig] of Object.entries(template.variables)) {
      if (varConfig.required && !(varName in variables)) {
        const description = varConfig.description || 'No description available';
        missingRequired.push({
          variable: varName,
          description: description,
          type: varConfig.type
        });
      }
      
      // Type checking - only validate if variable has a non-null/undefined value
      // For optional variables, null/undefined should be allowed without type errors
      if (varName in variables) {
        const value = variables[varName];
        
        // Skip type checking for optional variables with null/undefined values
        if (!varConfig.required && (value === null || value === undefined)) {
          continue; // Optional variables can be null/undefined
        }
        
        // typeof null is 'object', handle it specially
        const actualType = value === null ? 'null' : 
                          Array.isArray(value) ? 'array' : 
                          typeof value;
        const expectedType = varConfig.type;
        
        // Type validation
        if (expectedType && actualType !== expectedType && actualType !== 'null') {
          typeErrors.push({
            variable: varName,
            expected: expectedType,
            actual: actualType
          });
        }
        
        // Enum validation (skip if null/undefined for optional variables)
        if (varConfig.enum && value !== null && value !== undefined) {
          if (!varConfig.enum.includes(value)) {
            enumErrors.push({
              variable: varName,
              validValues: varConfig.enum,
              receivedValue: value
            });
          }
        }
      }
    }
    
    // Build user-friendly error message
    if (missingRequired.length > 0 || typeErrors.length > 0 || enumErrors.length > 0) {
      const errorParts = [];
      
      if (missingRequired.length > 0) {
        errorParts.push('Missing required variables:');
        missingRequired.forEach(err => {
          errorParts.push(`  - ${err.variable} (${err.type}): ${err.description}`);
        });
      }
      
      if (typeErrors.length > 0) {
        errorParts.push('\nType mismatches:');
        typeErrors.forEach(err => {
          errorParts.push(`  - ${err.variable}: expected ${err.expected}, got ${err.actual}`);
        });
      }
      
      if (enumErrors.length > 0) {
        errorParts.push('\nInvalid values:');
        enumErrors.forEach(err => {
          errorParts.push(`  - ${err.variable}: must be one of [${err.validValues.join(', ')}], got '${err.receivedValue}'`);
        });
      }
      
      const error = new Error(errorParts.join('\n'));
      error.code = 'VALIDATION_ERROR';
      error.details = { missingRequired, typeErrors, enumErrors };
      throw error;
    }
  },

  /**
   * Estimate token count for a prompt
   * 
   * @param {String} prompt - Prompt text
   * @returns {Number} - Estimated token count
   */
  getEstimatedTokens: function(prompt) {
    // Rough estimation: 1 token ≈ 4 characters
    // More accurate: use tiktoken library
    return Math.ceil(prompt.length / 4);
  },

  /**
   * Get a versioned identifier for a prompt template.
   *
   * Returns `<name>_<version>` (e.g. `response_evaluation_subjective_1.0`).
   * Leverages the existing template cache so there is no extra I/O on
   * repeated calls.
   *
   * This value must be stored in audit logs and incremented manually in the
   * prompt JSON file whenever the evaluation prompt changes.
   *
   * @param {String} templateName - Name of the prompt template file (without .json)
   * @returns {Promise<String>} - Versioned prompt identifier
   *
   * @example
   * const version = await aiService.getPromptVersion('response_evaluation_subjective');
   * // → 'response_evaluation_subjective_1.0'
   */
  getPromptVersion: async function(templateName) {
    const template = await this._loadTemplate(templateName);
    const name    = template.name    || templateName;
    const version = template.version || 'unknown';
    return `${name}_${version}`;
  },

  // ========================================================================
  // PRIVATE METHODS
  // ========================================================================

  /**
   * Ensure the prompt template version is registered in the database.
   *
   * Rules:
   *   • name + version NOT in DB  →  create a new PromptVersion record.
   *   • name + version already in DB, hash matches  →  no-op (fast path via
   *     in-memory Set after the first verification per server process).
   *   • name + version already in DB, hash MISMATCH  →  throw a hard error.
   *     The developer must increment "version" in the prompt JSON file before
   *     any AI call can proceed.
   *
   * The functional hash covers `template` (the prompt body) and `variables`
   * (which control defaults and validation).  Fields like `description` and
   * `author` are informational and do not trigger a version-bump requirement.
   *
   * Concurrency: a thin in-memory Set (_verifiedPromptVersions) prevents
   * redundant DB hits within the same server process.  A try/catch on the
   * create call handles the rare concurrent-first-start race gracefully.
   *
   * @param {Object} template - Parsed prompt template object
   * @throws {Error} If content has changed without a version bump
   * @private
   */
  _ensurePromptVersionRegistered: async function(template) {
    const name    = template.name;
    const version = template.version;

    if (!name || !version) {
      throw new Error(
        `Prompt template is missing required fields 'name' or 'version'. ` +
        `Please add them to the prompt JSON file.`
      );
    }

    const cacheKey = `${name}@${version}`;

    // Fast path: already verified during this server process lifetime
    if (_verifiedPromptVersions.has(cacheKey)) {
      return;
    }

    // Compute hash over the parts that affect what the LLM receives
    const functionalContent = JSON.stringify({
      template:  template.template,
      variables: template.variables || {},
    });
    const hash = crypto.createHash('sha256').update(functionalContent).digest('hex');

    // DB lookup
    const existing = await PromptVersion.findOne({ name, version });

    if (existing) {
      // Same name+version found — verify content hasn't drifted without a bump
      if (existing.templateHash !== hash) {
        throw new Error(
          `[PromptVersion] Prompt '${name}' content has been modified but version ` +
          `'${version}' has not been updated.\n` +
          `Stored hash : ${existing.templateHash}\n` +
          `Current hash: ${hash}\n` +
          `→ Please increment "version" in api/prompts/${name}.json before proceeding.`
        );
      }

      // Content matches — mark as verified and return
      _verifiedPromptVersions.add(cacheKey);
      return;
    }

    // New (name, version) pair — register it
    try {
      await PromptVersion.create({
        name,
        version,
        templateHash:    hash,
        templateContent: template,
        description:     template.description || null,
        author:          template.author      || null,
        registeredAt:    new Date().toISOString(),
      });

      sails.log.info(`[PromptVersion] Registered new prompt version: ${name} v${version}`);

    } catch (createErr) {
      // Another process may have created the record concurrently — re-check
      const raceCheck = await PromptVersion.findOne({ name, version });
      if (!raceCheck) {
        // Genuine DB error — propagate
        throw createErr;
      }
      // Record now exists; verify hash (same logic as the `existing` branch above)
      if (raceCheck.templateHash !== hash) {
        throw new Error(
          `[PromptVersion] Prompt '${name}' content has been modified but version ` +
          `'${version}' has not been updated.\n` +
          `Stored hash : ${raceCheck.templateHash}\n` +
          `Current hash: ${hash}\n` +
          `→ Please increment "version" in api/prompts/${name}.json before proceeding.`
        );
      }
    }

    _verifiedPromptVersions.add(cacheKey);
  },

  /**
   * Load a prompt template from file
   * @private
   */
  _loadTemplate: async function(templateName) {
    // Check cache first
    const cacheKey = `template:${templateName}`;
    if (promptCache.has(cacheKey)) {
      const cached = promptCache.get(cacheKey);
      if (Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
      }
    }
    
    // Load from file
    const templatePath = path.join(sails.config.appPath, 'api', 'prompts', `${templateName}.json`);
    
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Prompt template not found: ${templateName}`);
    }
    
    const templateData = fs.readFileSync(templatePath, 'utf8');
    const template = JSON.parse(templateData);
    
    // Cache it
    promptCache.set(cacheKey, {
      data: template,
      timestamp: Date.now()
    });
    
    return template;
  },

  /**
   * Apply default values to variables
   * @private
   */
  _applyDefaults: function(template, variables) {
    const merged = { ...variables };
    
    if (template.variables) {
      for (const [varName, varConfig] of Object.entries(template.variables)) {
        if (!(varName in merged) && 'default' in varConfig) {
          merged[varName] = varConfig.default;
        }
      }
    }
    
    return merged;
  },

  /**
   * Replace variables in template string
   * Supports Handlebars syntax:
   * - Simple: {{variable}}
   * - Nested: {{user.profile.name}}
   * - Conditionals: {{#if condition}}...{{/if}}
   * - Loops: {{#each array}}{{this.prop}}{{/each}}
   * - Else: {{#if}}...{{else}}...{{/if}}
   * 
   * NOTE: Template can be either:
   * - String: Direct template string with \n for newlines
   * - Array: Array of strings (more readable in JSON), joined with \n
   * 
   * @private
   */
  _replaceVariables: function(template, variables) {
    // Handle both array and string formats
    // Array format: ["line 1", "line 2", "line 3"]
    // String format: "line 1\nline 2\nline 3"
    const templateString = Array.isArray(template) ? template.join('\n') : template;
    
    try {
      // Compile the template using Handlebars
      const compiledTemplate = Handlebars.compile(templateString, {
        noEscape: true, // Don't HTML-escape (we're generating text, not HTML)
        strict: false,  // Don't throw on missing variables
      });
      
      // Execute the template with variables
      const result = compiledTemplate(variables);
      
      return result;
      
    } catch (error) {
      sails.log.error('Error processing Handlebars template:', error);
      throw new Error(`Template compilation failed: ${error.message}`);
    }
  },

  /**
   * Resolve variable using dot notation
   * @private
   */
  _resolveVariable: function(path, obj) {
    return path.split('.').reduce((current, prop) => {
      return current ? current[prop] : undefined;
    }, obj);
  },

  /**
   * Execute method on variable (e.g., array.join(', '))
   * @private
   */
  _executeMethod: function(expression, variables) {
    // Parse: skills.join(', ')
    const match = expression.match(/^([a-zA-Z0-9_.]+)\.([a-zA-Z]+)\((.+)\)$/);
    
    if (!match) {
      throw new Error(`Invalid method expression: ${expression}`);
    }
    
    const [, varPath, methodName, argsStr] = match;
    const obj = this._resolveVariable(varPath, variables);
    
    if (!obj || typeof obj[methodName] !== 'function') {
      throw new Error(`Method '${methodName}' not found on '${varPath}'`);
    }
    
    // Parse arguments (simple string/number support)
    const args = argsStr.split(',').map(arg => {
      arg = arg.trim().replace(/^['"]|['"]$/g, '');
      return isNaN(arg) ? arg : Number(arg);
    });
    
    return obj[methodName](...args);
  },

  /**
   * Format value for insertion
   * @private
   */
  _formatValue: function(value) {
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  },

  /**
   * Parse problems from AI response
   * @private
   */
  _parseProblemsResponse: function(response) {
    try {
      // Response is already parsed JSON if responseFormat: 'json'
      if (typeof response === 'object' && response.problems) {
        return response.problems;
      }
      
      // Try to parse if string
      if (typeof response === 'string') {
        const parsed = JSON.parse(response);
        return parsed.problems || parsed;
      }
      
      return response;
      
    } catch (error) {
      sails.log.error('Error parsing problems response:', error);
      throw new Error('Failed to parse AI response');
    }
  },

  /**
   * Parse evaluation response
   * @private
   */
  _parseEvaluationResponse: function(response) {
    try {
      if (typeof response === 'string') {
        return JSON.parse(response);
      }
      return response;
    } catch (error) {
      sails.log.error('Error parsing evaluation response:', error);
      throw new Error('Failed to parse evaluation response');
    }
  },

  /**
   * Parse feedback response
   * @private
   */
  _parseFeedbackResponse: function(response) {
    if (typeof response === 'string') {
      return { feedback: response };
    }
    return response;
  },

  /**
   * Log AI usage for analytics
   * @private
   */
  _logUsage: async function(prompt, response, options) {
    try {
      const tokens = this.getEstimatedTokens(prompt);
      
      sails.log.info('AI Usage:', {
        model: options.model || 'unknown',
        tokens: tokens,
        timestamp: new Date()
      });
      
      // TODO: Store in database for analytics
      
    } catch (error) {
      sails.log.error('Error logging AI usage:', error);
    }
  },

  /**
   * Delay helper for retries
   * @private
   */
  _delay: function(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

};

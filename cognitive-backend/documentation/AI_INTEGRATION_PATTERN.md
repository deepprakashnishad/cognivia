# AI Integration Pattern

**Last Updated:** March 5, 2026  
**Status:** Standard Practice

---

## Overview

This document defines the standard pattern for integrating AI functionality into the Cognivia backend. All AI-powered features MUST follow this architecture to ensure consistency, maintainability, and testability.

---

## Architecture Layers

```
Controller (thin)
    ↓
Service Layer (business logic orchestration)
    ↓
AI Service (dedicated AI integration)
    ↓ uses
aiService.buildPrompt() → aiService.callAI() → aiProvider
```

---

## Core Components

### 1. **aiService** (`api/services/aiService.js`)
- **Purpose:** Centralized prompt building and AI call management
- **Template Engine:** Uses Handlebars for advanced templating (conditionals, loops)
- **Key Methods:**
  - `buildPrompt(templateName, variables)` - Build prompt from template
  - `callAI(prompt, options)` - Execute AI call with retry logic
  - `validatePromptVariables()` - Ensure required variables present

### 2. **aiProvider** (`api/services/aiProvider.js`)
- **Purpose:** Multi-provider abstraction (OpenAI, Claude, Ollama)
- **Key Methods:**
  - `call(provider, prompt, options)` - Route to correct provider
  - `callOpenAI(prompt, options)` - OpenAI integration
  - `callClaude(prompt, options)` - Anthropic integration

### 3. **Prompt Templates** (`api/prompts/*.json`)
- **Purpose:** Human-readable, version-controlled prompt definitions
- **Format:** JSON with Handlebars template syntax
- **Location:** ALWAYS in `api/prompts/` folder
- **Template Engine:** Handlebars (supports conditionals, loops, nested data)

---

## Implementation Pattern

### Handlebars Template Syntax

All prompt templates use **Handlebars** templating engine, which supports:

- **Variables:** `{{variableName}}`
- **Nested properties:** `{{user.profile.name}}`
- **Conditionals:** `{{#if condition}}...{{else}}...{{/if}}`
- **Loops:** `{{#each items}}{{this.property}}{{/each}}`
- **Comments:** `{{! This is a comment }}`

### Step 1: Create Prompt Template

**File:** `api/prompts/your_feature.json`

```json
{
  "name": "your_feature",
  "description": "Description of what this prompt generates",
  "version": "1.0.0",
  "variables": {
    "requiredVar": {
      "type": "string",
      "required": true,
      "description": "Description of this variable"
    },
    "optionalVar": {
      "type": "string",
      "required": false,
      "description": "Optional variable"
    }
  },
  "template": [
    "You are an expert in {{domain}}.",
    "",
    "=== TASK ===",
    "Generate content for: {{requiredVar}}",
    "{{#if optionalVar}}",
    "Additional context: {{optionalVar}}",
    "{{/if}}",
    "",
    "=== OUTPUT REQUIREMENTS ===",
    "Return a JSON object with the following structure:",
    "{",
    "  \"field1\": \"...\",",
    "  \"field2\": [...]",
    "}"
  ],
  "systemPrompt": "You are a helpful AI assistant specialized in...",
  "metadata": {
    "author": "Cognivia Team",
    "version": "1.0.0",
    "category": "feature_category",
    "tags": ["tag1", "tag2"]
  }
}
```

### Step 2: Create Dedicated AI Service

**File:** `api/services/AIYourFeatureService.js`

```javascript
/**
 * AIYourFeatureService.js
 *
 * AI provider integration for [your feature].
 *
 * RESPONSIBILITIES:
 * - Build prompts using aiService
 * - Call AI providers via aiService
 * - Handle AI-specific error scenarios
 * - Provide development fallbacks
 */

'use strict';

module.exports = {

  /**
   * Generate [content] using AI.
   *
   * @param {Object} context - Input context
   * @returns {Promise<Object>} Generated content
   */
  generateContent: async function(context) {
    try {
      sails.log.info(`[AIYourFeatureService] Generating content...`);

      // Build prompt using aiService (validation happens here)
      const prompt = await this._buildPrompt(context);

      // Call AI using aiService
      const options = {
        model: 'gpt-4',
        temperature: 0.7,
        maxTokens: 2000,
        responseFormat: 'json',
        provider: 'openai',
      };

      const result = await aiService.callAI(prompt, options);

      return result;

    } catch (error) {
      // Handle validation errors (don't call AI if validation fails)
      if (error.code === 'VALIDATION_ERROR') {
        sails.log.warn('[AIYourFeatureService] Validation failed. AI call prevented.');
        // Preserve the validation error with details
        const validationError = new Error(error.message);
        validationError.code = 'VALIDATION_ERROR';
        validationError.details = error.details;
        throw validationError;
      }
      
      sails.log.error('[AIYourFeatureService] Generation failed:', error);
      
      // Fallback to mock in development (only for non-validation errors)
      if (process.env.NODE_ENV === 'development') {
        sails.log.warn('[AIYourFeatureService] Using mock content');
        return this._generateMockContent(context);
      }
      
      throw new Error(`AI generation failed: ${error.message}`);
    }
  },

  /**
   * Build AI prompt using aiService.
   *
   * @param {Object} context
   * @returns {Promise<String>}
   * @private
   */
  _buildPrompt: async function(context) {
    // Prepare variables for template
    const variables = {
      requiredVar: context.requiredField,
      optionalVar: context.optionalField || null,
    };

    // Build prompt using aiService template system
    const prompt = await aiService.buildPrompt('your_feature', variables);

    return prompt;
  },

  /**
   * Generate mock content for development/testing.
   *
   * @param {Object} context
   * @returns {Object}
   * @private
   */
  _generateMockContent: function(context) {
    return {
      field1: 'Mock data',
      field2: ['item1', 'item2'],
    };
  },

};
```

### Step 3: Create Orchestration Service

**File:** `api/services/YourFeatureService.js`

```javascript
/**
 * YourFeatureService.js
 *
 * Orchestrates [your feature] workflow.
 *
 * RESPONSIBILITIES:
 * - Business logic and workflow orchestration
 * - Data validation and persistence
 * - Calling AI service for generation
 * - Aggregating results
 */

'use strict';

const AIYourFeatureService = require('./AIYourFeatureService');

module.exports = {

  /**
   * Main workflow method.
   *
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  processRequest: async function(options) {
    try {
      // 1. Validate input
      if (!options.required) {
        throw new Error('Required field missing');
      }

      // 2. Fetch related data
      const data = await SomeModel.findOne({ id: options.id });

      // 3. Generate content via AI
      const generated = await AIYourFeatureService.generateContent({
        requiredField: data.field,
        optionalField: options.optional,
      });

      // 4. Validate AI output
      if (!generated || !generated.field1) {
        throw new Error('Invalid AI output');
      }

      // 5. Save results
      const saved = await SomeModel.create({
        ...generated,
        status: 'draft',
      }).fetch();

      // 6. Return summary
      return {
        success: true,
        id: saved.id,
      };

    } catch (error) {
      sails.log.error('[YourFeatureService] Process failed:', error);
      throw error;
    }
  },

};
```

### Step 4: Create Controller

**File:** `api/controllers/your-feature/GenerateController.js`

```javascript
/**
 * GenerateController.js
 *
 * Controller for [your feature].
 *
 * RESPONSIBILITIES:
 * - HTTP request/response handling
 * - Input validation
 * - Delegating to service layer
 * - Error mapping to HTTP status codes
 */

'use strict';

module.exports = {

  /**
   * Generate content endpoint.
   *
   * POST /api/your-feature/generate
   */
  generate: async function(req, res) {
    try {
      const { required, optional } = req.body;

      // Validate input
      if (!required) {
        return res.badRequest({
          success: false,
          message: 'required field is required',
        });
      }

      // Delegate to service
      const result = await sails.services.yourfeatureservice.processRequest({
        required,
        optional,
      });

      // Return success
      return res.ok({
        success: true,
        data: result,
      });

    } catch (error) {
      sails.log.error('[GenerateController] Failed:', error);

      // Map errors to HTTP codes
      if (error.message.includes('not found')) {
        return res.notFound({ success: false, message: error.message });
      }

      return res.serverError({
        success: false,
        message: error.message,
      });
    }
  },

};
```

---

## Best Practices

### ✅ DO

1. **Always use prompt templates** in `api/prompts/` folder
2. **Create dedicated AI service** (e.g., `AIYourFeatureService.js`)
3. **Use aiService.buildPrompt()** for template-based prompts
4. **Use aiService.callAI()** for AI provider calls
5. **Mark all required variables** as `required: true` in template
6. **Handle validation errors** separately from generation errors
7. **Provide mock fallbacks** for development
8. **Log all AI operations** with descriptive context
9. **Validate AI output** before persisting to database
10. **Use JSON response format** for structured data
11. **Handle retries automatically** (via aiService)
12. **Version your prompt templates**

### ❌ DON'T

1. **Don't hardcode prompts** in service files
2. **Don't call aiProvider directly** (use aiService)
3. **Don't put AI logic in controllers**
4. **Don't skip validation** of required variables
5. **Don't call AI with incomplete data** (validation prevents this)
6. **Don't skip mock fallbacks** for development
7. **Don't trust AI output** without validation
8. **Don't use string concatenation** for prompts
9. **Don't skip error logging**
10. **Don't ignore versioning** for prompts

---

## Example: Curriculum Generation

### Reference Implementation

- **Prompt:** [`api/prompts/curriculum_generation.json`](../api/prompts/curriculum_generation.json)
- **AI Service:** [`api/services/AICurriculumService.js`](../api/services/AICurriculumService.js)
- **Orchestration:** [`api/services/CurriculumGenerationService.js`](../api/services/CurriculumGenerationService.js)
- **Controller:** [`api/controllers/admin/GenerateCurriculumController.js`](../api/controllers/admin/GenerateCurriculumController.js)

### Flow Diagram

```
POST /api/admin/curriculum/generate
    ↓
GenerateCurriculumController.generate()
    ↓
CurriculumGenerationService.generateForTopic()
    ↓ (for each grade)
AICurriculumService.generateSkillMatrix()
    ↓
aiService.buildPrompt('curriculum_generation', {...})
    ↓
aiService.callAI(prompt, options)
    ↓
aiProvider.callOpenAI(prompt, options)
    ↓
OpenAI API
```

---

## Validation & Error Handling

### Automatic Validation

The `aiService.buildPrompt()` method **automatically validates** all required variables before building the prompt. This prevents unnecessary AI API calls when required data is missing.

#### Validation Process

1. **Template Loading** - Reads prompt template from `api/prompts/`
2. **Variable Validation** - Checks all `required: true` variables
3. **Type Checking** - Validates variable types match template definitions
4. **Enum Validation** - Ensures enum values are within allowed options
5. **Error Prevention** - Throws `VALIDATION_ERROR` before AI call if validation fails

#### Error Response Format

When validation fails, the error includes:

```javascript
{
  code: 'VALIDATION_ERROR',
  message: 'Missing required variables:\n  - topicName (string): Name of the topic...',
  details: {
    missingRequired: [
      { variable: 'topicName', description: '...', type: 'string' }
    ],
    typeErrors: [],
    enumErrors: []
  }
}
```

#### Controller Error Handling

Controllers should catch validation errors and return user-friendly responses:

```javascript
catch (error) {
  // Handle validation errors (missing required variables)
  if (error.code === 'VALIDATION_ERROR') {
    return res.badRequest({
      success: false,
      message: 'Cannot generate content due to validation errors',
      error: error.message,
      details: error.details,
      note: 'AI call was prevented due to missing or invalid required data',
    });
  }
  
  // Handle other errors...
}
```

### Benefits

✅ **Prevents unnecessary API calls** - No AI call made when data is invalid  
✅ **Saves costs** - Avoids wasting tokens on incomplete prompts  
✅ **Better debugging** - Clear error messages about what's missing  
✅ **Data quality** - Ensures all required context is present  
✅ **User-friendly** - Descriptive errors help developers fix issues quickly

---

## Testing AI Integration

### Development Mode

```javascript
// Set environment variable
NODE_ENV=development

// AI service will use mock fallbacks automatically
const result = await AIYourFeatureService.generateContent(context);
// Returns mock data without calling external API
```

### Production Mode

```javascript
// Requires valid API keys in config/custom.js or .env
// OPENAI_API_KEY=sk-...
// ANTHROPIC_API_KEY=sk-ant-...

const result = await AIYourFeatureService.generateContent(context);
// Calls real AI provider
```

---

## Configuration

### API Keys

**File:** `config/custom.js` or `.env`

```javascript
module.exports.custom = {
  openaiApiKey: process.env.OPENAI_API_KEY,
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
};
```

### Model Selection

```javascript
const options = {
  model: 'gpt-4',           // or 'gpt-4-turbo', 'gpt-3.5-turbo'
  temperature: 0.7,         // 0.0-1.0 (higher = more creative)
  maxTokens: 2000,          // Max response length
  responseFormat: 'json',   // 'json' or 'text'
  provider: 'openai',       // 'openai', 'claude', 'ollama'
};
```

---

## Troubleshooting

### Issue: "Template not found"
- Ensure prompt file exists in `api/prompts/`
- Check template name matches filename (without .json)

### Issue: "Required variable missing"
- Check prompt template's `variables` section
- Ensure all required variables passed to `buildPrompt()`

### Issue: "AI returned invalid JSON"
- Verify `responseFormat: 'json'` in options
- Check template instructs model to return JSON
- Model must support JSON mode (gpt-4, gpt-4-turbo, etc.)

### Issue: "Rate limit exceeded"
- aiService automatically retries with backoff
- Consider implementing request queue for high-volume use cases

---

## Summary

**Golden Rule:** All AI integration MUST follow this pattern:

1. Prompt template in `api/prompts/`
2. Dedicated AI service using `aiService`
3. Orchestration service for business logic
4. Thin controller for HTTP handling

This ensures consistency, maintainability, and makes it easy to add new AI features in the future.

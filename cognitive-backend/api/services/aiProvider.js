/**
 * aiProvider.js
 * 
 * AI Provider Abstraction Layer
 * 
 * Supports multiple AI providers:
 * - OpenAI (GPT-3.5, GPT-4)
 * - Anthropic (Claude)
 * - Local models (Ollama)
 * - Fallback mechanisms
 * 
 * USAGE:
 * const response = await aiProvider.call('openai', prompt, options);
 */

const axios = require('axios');

module.exports = {

  /**
   * Call an AI provider
   * 
   * @param {String} provider - Provider name ('openai', 'claude', 'ollama')
   * @param {String} prompt - Prompt text
   * @param {Object} options - Call options
   * @returns {Promise<Object|String>} - AI response
   */
  call: async function(provider, prompt, options = {}) {
    switch (provider.toLowerCase()) {
      case 'openai':
        return this.callOpenAI(prompt, options);
      
      case 'claude':
      case 'anthropic':
        return this.callClaude(prompt, options);
      
      case 'ollama':
        return this.callOllama(prompt, options);
      
      default:
        throw new Error(`Unknown AI provider: ${provider}`);
    }
  },

  /**
   * Call OpenAI API
   * 
   * @param {String} prompt - Prompt text
   * @param {Object} options - OpenAI options
   * @returns {Promise<Object|String>} - Response
   */
  callOpenAI: async function(prompt, options = {}) {
    try {
      const apiKey = sails.config.custom.openaiApiKey || process.env.OPENAI_API_KEY;
      
      if (!apiKey) {
        throw new Error('OpenAI API key not configured');
      }

      const model = options.model || 'gpt-4';
      const temperature = options.temperature ?? 0.7;
      const maxTokens = options.maxTokens || 2000;

      // Models that support response_format: json_object
      const JSON_MODE_SUPPORTED_MODELS = [
        'gpt-4o', 'gpt-4o-mini',
        'gpt-4-turbo', 'gpt-4-turbo-preview', 'gpt-4-turbo-2024-04-09',
        'gpt-3.5-turbo-1106', 'gpt-3.5-turbo-0125', 'gpt-3.5-turbo'
      ];
      const supportsJsonMode = JSON_MODE_SUPPORTED_MODELS.some(m => model.startsWith(m));
      
      const requestBody = {
        model: model,
        messages: [
          {
            role: 'system',
            content: options.systemPrompt || 'You are a helpful AI assistant for educational assessment.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: temperature,
        max_tokens: maxTokens
      };

      // Add response format if JSON requested and model supports it
      if (options.responseFormat === 'json') {
        if (supportsJsonMode) {
          requestBody.response_format = { type: 'json_object' };
        }
        // Always instruct the model to respond with JSON (required for json_object mode too)
        if (!requestBody.messages[0].content.toLowerCase().includes('json')) {
          requestBody.messages[0].content += ' Always respond with valid JSON.';
        }
      }

      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        requestBody,
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: options.timeout || 120000 // 2 minutes
        }
      );

      const content = response.data.choices[0].message.content;
      
      // Parse JSON if requested
      if (options.responseFormat === 'json') {
        try {
          return JSON.parse(content);
        } catch (error) {
          sails.log.error('Failed to parse OpenAI JSON response:', content);
          throw new Error('AI returned invalid JSON');
        }
      }

      return content;

    } catch (error) {
      // Handle rate limiting
      if (error.response?.status === 429) {
        throw new Error('OpenAI rate limit exceeded. Please try again later.');
      }
      
      // Handle invalid API key
      if (error.response?.status === 401) {
        throw new Error('Invalid OpenAI API key');
      }

      sails.log.error('OpenAI API error:', error.response?.data || error.message);
      throw new Error(`OpenAI API call failed: ${error.message}`);
    }
  },

  /**
   * Call Anthropic Claude API
   * 
   * @param {String} prompt - Prompt text
   * @param {Object} options - Claude options
   * @returns {Promise<Object|String>} - Response
   */
  callClaude: async function(prompt, options = {}) {
    try {
      const apiKey = sails.config.custom.anthropicApiKey || process.env.ANTHROPIC_API_KEY;
      
      if (!apiKey) {
        throw new Error('Anthropic API key not configured');
      }

      const model = options.model || 'claude-3-opus-20240229';
      const maxTokens = options.maxTokens || 2000;

      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: model,
          max_tokens: maxTokens,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          system: options.systemPrompt || 'You are a helpful AI assistant for educational assessment.'
        },
        {
          headers: {
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'Content-Type': 'application/json'
          },
          timeout: options.timeout || 120000
        }
      );

      const content = response.data.content[0].text;

      // Parse JSON if requested
      if (options.responseFormat === 'json') {
        try {
          return JSON.parse(content);
        } catch (error) {
          sails.log.error('Failed to parse Claude JSON response:', content);
          throw new Error('AI returned invalid JSON');
        }
      }

      return content;

    } catch (error) {
      if (error.response?.status === 429) {
        throw new Error('Claude rate limit exceeded. Please try again later.');
      }

      sails.log.error('Claude API error:', error.response?.data || error.message);
      throw new Error(`Claude API call failed: ${error.message}`);
    }
  },

  /**
   * Call Ollama (local models)
   * 
   * @param {String} prompt - Prompt text
   * @param {Object} options - Ollama options
   * @returns {Promise<String>} - Response
   */
  callOllama: async function(prompt, options = {}) {
    try {
      const baseUrl = sails.config.custom.ollamaUrl || 'http://localhost:11434';
      const model = options.model || 'llama2';

      const response = await axios.post(
        `${baseUrl}/api/generate`,
        {
          model: model,
          prompt: prompt,
          stream: false,
          options: {
            temperature: options.temperature ?? 0.7,
            num_predict: options.maxTokens || 2000
          }
        },
        {
          timeout: options.timeout || 120000
        }
      );

      const content = response.data.response;

      // Parse JSON if requested
      if (options.responseFormat === 'json') {
        try {
          return JSON.parse(content);
        } catch (error) {
          sails.log.error('Failed to parse Ollama JSON response:', content);
          throw new Error('AI returned invalid JSON');
        }
      }

      return content;

    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Ollama is not running. Please start Ollama service.');
      }

      sails.log.error('Ollama API error:', error.message);
      throw new Error(`Ollama API call failed: ${error.message}`);
    }
  },

  /**
   * Call AI with automatic fallback
   * 
   * @param {String} prompt - Prompt text
   * @param {Object} options - Options with providers array
   * @returns {Promise<Object|String>} - Response
   */
  callWithFallback: async function(prompt, options = {}) {
    const providers = options.providers || ['openai', 'claude', 'ollama'];
    
    for (let i = 0; i < providers.length; i++) {
      try {
        sails.log.info(`Trying AI provider: ${providers[i]}`);
        return await this.call(providers[i], prompt, options);
      } catch (error) {
        sails.log.warn(`Provider ${providers[i]} failed:`, error.message);
        
        // If last provider, throw error
        if (i === providers.length - 1) {
          throw new Error('All AI providers failed');
        }
        
        // Continue to next provider
        continue;
      }
    }
  },

  /**
   * Get available providers
   * 
   * @returns {Promise<Array>} - List of available providers
   */
  getAvailableProviders: async function() {
    const providers = [];

    // Check OpenAI
    if (sails.config.custom.openaiApiKey || process.env.OPENAI_API_KEY) {
      providers.push('openai');
    }

    // Check Claude
    if (sails.config.custom.anthropicApiKey || process.env.ANTHROPIC_API_KEY) {
      providers.push('claude');
    }

    // Check Ollama
    try {
      const baseUrl = sails.config.custom.ollamaUrl || 'http://localhost:11434';
      await axios.get(`${baseUrl}/api/tags`, { timeout: 2000 });
      providers.push('ollama');
    } catch (error) {
      // Ollama not available
    }

    return providers;
  }

};

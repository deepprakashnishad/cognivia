/**
 * Environment Configuration Loader
 * 
 * Single source of truth for all environment variables.
 * NO other file may read process.env directly.
 * 
 * Rules:
 * - Read once at startup
 * - Validate required variables
 * - Normalize types (strings → booleans, numbers)
 * - Export frozen object
 * - NO circular imports
 * - NO side effects
 */

const dotenv = require('dotenv');

dotenv.config();

/**
 * Parse boolean from environment string
 */
function parseBoolean(value, defaultValue) {
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === 'true';
}

/**
 * Parse number from environment string
 */
function parseNumber(value, defaultValue) {
  if (value === undefined) return defaultValue;
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) return defaultValue;
  return parsed;
}

/**
 * Parse enum with validation
 */
function parseEnum(value, allowedValues, defaultValue) {
  if (value === undefined) return defaultValue;
  if (allowedValues.includes(value)) {
    return value;
  }
  return defaultValue;
}

/**
 * Require environment variable (throw if missing)
 */
function requireEnv(key) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`FATAL: Required environment variable ${key} is not set`);
  }
  return value;
}

/**
 * Load and validate environment configuration
 */
const env = {
  NODE_ENV: parseEnum(
    process.env.NODE_ENV,
    ['development', 'production', 'test'],
    'development'
  ),
  
  PORT: parseNumber(process.env.PORT, 1337),
  
  // AI Configuration (required in production)
  AI_PROVIDER: parseEnum(
    process.env.AI_PROVIDER,
    ['openai', 'gemini', 'local'],
    'local'
  ),
  
  AI_MODEL: process.env.AI_MODEL || 'gpt-4',
  
  // Feature Flags
  ENABLE_HINTS: parseBoolean(process.env.ENABLE_HINTS, true),
  
  ASSESSMENT_MODE: parseEnum(
    process.env.ASSESSMENT_MODE,
    ['practice', 'learning', 'exam', 'certification', 'challenge', 'manual'],
    'practice'
  ),
  
  // Authentication
  AUTH_STRATEGY: parseEnum(
    process.env.AUTH_STRATEGY,
    ['jwt', 'session', 'mock'],
    'jwt'
  ),
  
  JWT_SECRET: requireEnv('JWT_SECRET'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  
  // Database (optional - defaults to sails-disk in development)
  DATABASE_URL: process.env.DATABASE_URL,
  DB_HOST: process.env.DB_HOST,
  DB_PORT: parseNumber(process.env.DB_PORT, 5432),
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_NAME: process.env.DB_NAME,
};

/**
 * Export using CommonJS for Sails compatibility
 * Note: Not using Object.freeze() because Sails needs to merge config objects
 */
module.exports = env;

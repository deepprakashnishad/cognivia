/**
 * Custom configuration
 * (sails.config.custom)
 *
 * One-off settings specific to your application.
 *
 * For more information on custom configuration, visit:
 * https://sailsjs.com/config/custom
 */

const env = require('./env');

module.exports.custom = {

  /***************************************************************************
  *                                                                          *
  * Custom configuration for Cognitive Assessment Platform                   *
  *                                                                          *
  * Access these values via: sails.config.custom.jwtSecret                   *
  *                                                                          *
  ***************************************************************************/

  //  ╔═╗╦ ╦╔╦╗╦ ╦╔═╗╔╗╔╔╦╗╦╔═╗╔═╗╔╦╗╦╔═╗╔╗╔
  //  ╠═╣║ ║ ║ ╠═╣║╣ ║║║ ║ ║║  ╠═╣ ║ ║║ ║║║║
  //  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝╝╚╝ ╩ ╩╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝

  // JWT secret for token signing (REQUIRED in production)
  jwtSecret: env.JWT_SECRET || 'unsafe-dev-secret-change-in-production',
  
  // JWT token expiration time
  jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',

  //  ╔═╗╦  ╔═╗╔═╗╔╗╔╔═╗╦  ╔═╗╔═╗╔╗╔╔═╗╦╔═╗
  //  ║ ║╠═╝║╣ ║║║╠═╣║  ║  ║ ║║║║╠╣ ║║ ╦
  //  ╚═╝╩  ╚═╝╝╚╝╩ ╩╩  ╚═╝╚═╝╝╚╝╚  ╩╚═╝

  // OpenAI API key (for AI service)
  openaiApiKey: process.env.OPENAI_API_KEY,

  //  ╔═╗╦  ╔═╗╔═╗╔╦╗╦ ╦╦═╗╔═╗  ╔═╗╦  ╔═╗╔═╗╔═╗
  //  ╠╣ ║  ╠═╣║ ╦╚═╗╚╗╔╝╠╦╝║╣   ╠╣ ║  ╠═╣║ ╦╚═╗
  //  ╩  ╩═╝╩ ╩╚═╝╚═╝ ╩ ╩╚═╚═╝  ╚  ╩═╝╩ ╩╚═╝╚═╝

  // AI provider to use (openai, gemini, local)
  aiProvider: process.env.AI_PROVIDER || 'openai',
  
  // AI model to use
  aiModel: process.env.AI_MODEL || 'gpt-4',
  
  // Enable hints in practice mode
  enableHints: process.env.ENABLE_HINTS === 'false' ? false : true,
  
  // Default assessment mode
  assessmentMode: process.env.ASSESSMENT_MODE || 'practice',

  //  ╔═╗╔═╗╔═╗╦ ╦╦═╗╦╔╦╗╦ ╦
  //  ╚═╗║╣ ║  ║ ║╠╦╝║ ║ ╚╦╝
  //  ╚═╝╚═╝╚═╝╚═╝╩╚═╩ ╩  ╩ 

  // Base URL for the application (used in email links, etc.)
  baseUrl: process.env.BASE_URL || 'http://localhost:1337',

  //  ╔╦╗╦ ╦╦╔╗╔╦╔═╦╔╗╔╔═╗  ╔═╗╦═╗╔═╗╔═╗╦╦  ╔═╗
  //   ║ ╠═╣║║║║╠╩╗║║║║║ ╦  ╠═╝╠╦╝║ ║╠╣ ║║  ║╣ 
  //   ╩ ╩ ╩╩╝╚╝╩ ╩╩╝╚╝╚═╝  ╩  ╩╚═╚═╝╚  ╩╩═╝╚═╝

  // Difficulty gap thresholds for contextual thinking profile weightage
  // Gap = questionDifficulty - studentSkillLevel
  thinkingProfile: {
    // Gap below this: question is much below student level (low thinking weight)
    belowLevelThreshold: -1,
    // Gap above this: question is above student level (high thinking weight)
    aboveLevelThreshold: 1,
    // Weightage multipliers
    weightage: {
      belowLevel: 0.5,    // Question below skill level
      atLevel: 1.0,       // Question at skill level
      aboveLevel: 1.5     // Question above skill level
    }
  },

  //  ╔═╗╦ ╦╔═╗╔═╗╔╦╗╦╔═╗╔╗╔  ╔╦╗╔═╗╔╗╔╔═╗╔═╗╔═╗╔╦╗╔═╗╔╗╔╔╦╗
  //  ║═╬╗║ ║║╣ ╚═╗ ║ ║║ ║║║║  ║║║╠═╣║║║╠═╣║ ╦║╣ ║║║║╣ ║║║ ║ 
  //  ╚═╝╚╚═╝╚═╝╚═╝ ╩ ╩╚═╝╝╚╝  ╩ ╩╩ ╩╝╚╝╩ ╩╚═╝╚═╝╩ ╩╚═╝╝╚╝ ╩ 

  // Question generation and management settings
  questionManagement: {
    // Auto-approve AI-generated questions (make them immediately active and public/shared)
    // Set to false to require manual review before questions become active
    autoApproveAIQuestions: true,
    
    // Default visibility for AI-generated questions by role
    aiGenerationDefaults: {
      student: {
        status: 'active',      // Auto-approved
        visibility: 'public'   // Available to everyone
      },
      educator: {
        status: 'active',      // Auto-approved
        visibility: 'shared'   // Available to educators and admins
      },
      admin: {
        status: 'active',      // Auto-approved
        visibility: 'shared'   // Available to educators and admins
      }
    },
    
    // Default visibility for manually created questions (always start as draft)
    manualCreationDefaults: {
      status: 'draft',         // Requires activation
      visibility: 'private'    // Creator only until activated
    }
  },

  //  ╦═╗╔═╗╔═╗╔═╗╔═╗╔╗╔╔═╗╔═╗  ╔═╗╦  ╦╔═╗╦  ╦ ╦╔═╗╔╦╗╦╔═╗╔╗╔
  //  ╠╦╝║╣ ╚═╗╠═╝║ ║║║║╚═╗║╣   ║╣ ╚╗╔╝╠═╣║  ║ ║╠═╣ ║ ║║ ║║║║
  //  ╩╚═╚═╝╚═╝╩  ╚═╝╝╚╝╚═╝╚═╝  ╚═╝ ╚╝ ╩ ╩╩═╝╚═╝╩ ╩ ╩ ╩╚═╝╝╚╝

  // Default evaluation weightage for response assessment
  // AI will adjust these based on question type and intent
  responseEvaluation: {
    // Default weightage by question type
    defaultWeightage: {
      // Objective questions (auto-graded)
      'multiple-choice': { content: 100, communication: 0 },
      'multiple-select': { content: 100, communication: 0 },
      'true-false': { content: 100, communication: 0 },
      'numeric': { content: 100, communication: 0 },
      'fill-blank': { content: 100, communication: 0 },
      'matching': { content: 100, communication: 0 },
      'ordering': { content: 100, communication: 0 },
      
      // Subjective questions (AI-graded)
      'short-answer': { content: 70, communication: 30 },
      'essay': { content: 40, communication: 60 },
      'code': { content: 70, communication: 30 },
      'scenario': { content: 50, communication: 50 },
      'interactive': { content: 60, communication: 40 }
    },
    
    // Communication criteria weightage (sum = 100)
    communicationCriteria: {
      clarity: 30,      // Easy to understand
      structure: 30,    // Logical flow and organization
      coherence: 30,    // Ideas well-connected
      conciseness: 10   // Not unnecessarily verbose
    },
    
    // Language flexibility
    languageFlexibility: {
      allowMultipleLanguages: true,  // Accept answers in any language
      penalizeGrammar: false,         // Don't penalize grammar unless testing language
      focusOnMeaning: true            // Prioritize understanding over phrasing
    }
  },

};

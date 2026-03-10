/**
 * QuestionController.js
 *
 * Controller for question generation and management.
 *
 * KEY RULES:
 * 1. Students → AI generation → Public by default (populate DB gradually)
 * 2. Educators/Admins → Manual creation → Draft by default → Manual activation
 * 3. Questions with attempts → Immutable (can deactivate but not edit)
 * 4. Deactivated questions → Viewable by educators/students who attempted it
 *
 * GENERATION MODES:
 * - AI Generation (Students): Auto-approved, public, active
 * - AI Generation (Educators/Admins): Auto-approved, shared, active
 * - Manual Creation (Educators/Admins): Draft, private, needs activation
 *
 * LIFECYCLE:
 * draft → (activate) → active → (deactivate) → inactive
 *         └─ (delete) → deleted (if no attempts)
 *
 * IMMUTABILITY:
 * - Questions with attempts CANNOT be edited
 * - Can only be deactivated (status: inactive)
 * - Original content remains for historical reference
 *
 * @description :: Server-side controller for question management
 */

const Grading = require('../utils/grading');

/**
 * Build a human-readable summary string from the structuredAnswers object.
 * Used to populate AnswerSnapshot.response.solutionText when the caller
 * does not provide an explicit override.
 *
 * @param {string} qType          - Question type (e.g. 'multiple-choice')
 * @param {Object} structuredAnswers - Already-normalised answer structure
 * @returns {string}
 */
function _buildSolutionText(qType, structuredAnswers) {
  switch (qType) {
    case 'multiple-choice':
      return structuredAnswers.selectedText || structuredAnswers.selectedId || '';
    case 'multiple-select':
      return (structuredAnswers.selectedTexts || []).join(', ');
    case 'true-false':
      return structuredAnswers.value ? 'True' : 'False';
    case 'numeric': {
      const unit = structuredAnswers.unit ? ` ${structuredAnswers.unit}` : '';
      return `${structuredAnswers.value}${unit}`;
    }
    case 'matching':
      return (structuredAnswers.pairs || [])
        .map(p => `${p.promptId} → ${p.responseId}`)
        .join('; ');
    case 'ordering':
      return (structuredAnswers.sequence || []).join(' → ');
    case 'code':
    case 'code-completion':
    case 'code-correction':
    case 'code-review':
    case 'debugging':
    case 'refactoring':
      return structuredAnswers.code || '';
    default:
      return structuredAnswers.text || '';
  }
}

module.exports = {

  // ========================================================================
  // AI GENERATION (Students, Educators, Admins)
  // ========================================================================

  /**
   * Generate a question using AI
   *
   * POST /api/question/generate
   *
   * AUTHORIZATION:
   * - Students: Auto-pick from StudentTopicSkill based on topic, questions per config
   * - Educators/Admins: Provide grade/expertise (human-readable), questions per config
   *
   * REQUEST BODY:
   * {
   *   topics: ['fractions', 'decimals'],          // REQUIRED
   *   domain: 'Mathematics',                       // REQUIRED
   *   grade: 5,                                    // REQUIRED for educators/admins (numeric or passed from frontend)
   *   expertise: 'Intermediate',                   // REQUIRED for educators/admins (Novice|Beginner|Intermediate|Advanced|Expert)
   *   questionType: 'multiple-choice',             // REQUIRED
   *   assessmentType: 'traditional',               // REQUIRED
   *   language: 'en',                              // Optional
   *   studentContext: {},                          // Optional
   *   topicContext: {},                            // Optional
   *   cohortContext: {},                           // Optional
   *   assessmentContext: {}                        // Optional
   * }
   *
   * RESPONSE:
   * {
   *   message: 'Question generated successfully',
   *   question: { ... }
   * }
   */
  generateQuestion: async function (req, res) {
    try {
      // Check if user is authenticated
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'You must be logged in to generate questions',
        });
      }

      const userId = req.user.id;
      const userRole = req.user.role;

      // Extract and validate parameters
      let {
        topics,
        topicId,
        subTopic,
        subTopics,
        skills,
        domain,
        grade,
        expertise, // Renamed from difficultyLevel - now accepts Novice/Beginner/Intermediate/Advanced/Expert
        questionType,
        assessmentType,
        assessmentMode,
        language = 'en',
        temperature,
        studentContext,
        topicContext,
        cohortContext,
        scenarioArchetypeId,
        assessmentContext,
      } = req.body;

      const questionTypeEnum = Question?.attributes?.type?.validations?.isIn || [];
      const assessmentTypeEnum = Assessment?.attributes?.assessmentType?.validations?.isIn || [];
      const assessmentModeEnum = Assessment?.attributes?.mode?.validations?.isIn || [];
      const defaultAssessmentType = Assessment?.attributes?.assessmentType?.defaultsTo
        || assessmentTypeEnum[0]
        || 'hybrid';
      const defaultAssessmentMode = assessmentModeEnum.includes('practice')
        ? 'practice'
        : (assessmentModeEnum[0] || 'practice');
      if (!assessmentType) {
        assessmentType = defaultAssessmentType;
      }
      if (!assessmentMode) {
        assessmentMode = defaultAssessmentMode;
      }
      const preferredQuestionTypes = ['multiple-choice', 'short-answer', 'scenario'];

      const normalizedSubTopics = Array.isArray(subTopics)
        ? subTopics.filter(Boolean)
        : subTopic
          ? [subTopic]
          : [];

      const normalizedTopics = [
        ...(Array.isArray(topics) ? topics.filter(Boolean) : []),
        ...(topicId ? [topicId] : []),
        ...normalizedSubTopics,
      ];

      if (normalizedTopics.length > 0) {
        topics = Array.from(new Set(normalizedTopics));
      }

      const primaryTopicRef = topicId || (normalizedTopics.length > 0 ? normalizedTopics[0] : null);
      let resolvedTopic = null;

      if (primaryTopicRef) {
        resolvedTopic = await Topic.findOne({ id: primaryTopicRef });

        if (!resolvedTopic) {
          resolvedTopic = await Topic.findOne({ slug: primaryTopicRef })
            || await Topic.findOne({ name: primaryTopicRef });
        }
      }

      if (!domain && resolvedTopic && Array.isArray(resolvedTopic.domain) && resolvedTopic.domain.length > 0) {
        domain = resolvedTopic.domain[0];
      }

      if (!questionType) {
        const preferredPool = preferredQuestionTypes.filter((type) => questionTypeEnum.includes(type));
        const fallbackPool = questionTypeEnum.length > 0 ? questionTypeEnum : preferredQuestionTypes;
        const selectionPool = preferredPool.length > 0 ? preferredPool : fallbackPool;
        questionType = selectionPool[Math.floor(Math.random() * selectionPool.length)];
      }

      // Validate required fields
      if (!topics || !Array.isArray(topics) || topics.length === 0) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'topics is required and must be a non-empty array',
        });
      }

      if (!domain) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'domain is required',
        });
      }

      if (!assessmentTypeEnum.includes(assessmentType)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `assessmentType must be one of: ${assessmentTypeEnum.join(', ')}`,
        });
      }

      if (assessmentModeEnum.length > 0 && !assessmentModeEnum.includes(assessmentMode)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `assessmentMode must be one of: ${assessmentModeEnum.join(', ')}`,
        });
      }

      if (questionTypeEnum.length > 0 && !questionTypeEnum.includes(questionType)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `questionType must be one of: ${questionTypeEnum.join(', ')}`,
        });
      }

      let difficultyLevel; // Will be calculated (1-60 scale)

      // ROLE-SPECIFIC GRADE AND DIFFICULTY HANDLING
      let studentProfile = null;
      let topicSkill = null;

      if (userRole === 'student') {
        // Students: Auto-pick from StudentTopicSkill based on first topic
        const primaryTopic = primaryTopicRef || topics[0]; // Use resolved topic if possible
        
        // Find student profile (for fallback)
        studentProfile = await Student.findOne({ userId: userId });
        if (!studentProfile) {
          return res.status(400).json({
            error: 'Profile not found',
            message: 'Student profile is required. Please create your profile first.',
          });
        }

        // Try to find StudentTopicSkill for this topic
        topicSkill = await StudentTopicSkill.findOne({
          studentId: userId,
          topicId: primaryTopic,
        });

        if (topicSkill) {
          // Found topic skill record - use cognitiveDifficultyScore (source of truth)
          // This is maintained by AdaptiveSkillUpdateService via convergence math
          if (topicSkill.cognitiveDifficultyScore != null) {
            difficultyLevel = topicSkill.cognitiveDifficultyScore;
          } else {
            // Fallback to grade baseline if not yet computed
            sails.log.warn(
              `Student ${userId}: StudentTopicSkill found but cognitiveDifficultyScore is null ` +
              `for topic=${primaryTopic}, using grade baseline`
            );
            grade = grade || studentProfile.grade;
            expertise = 'Novice';
            const Grading = require('../utils/grading');
            difficultyLevel = Grading.getDifficultyScore(grade, expertise);
          }
          
          // Derive grade and expertise from difficulty level
          const { gradeCode, stage, proficiencyLabel } = utils.Grading.getGradeAndProficiency(difficultyLevel);
          grade = gradeCode;
          expertise = proficiencyLabel;
          stage = stage;

          sails.log.info(`Student ${userId}: Found StudentTopicSkill for topic=${primaryTopic}, difficulty=${difficultyLevel}, grade=${grade}, expertise=${expertise}`);

        } else {
          // No topic skill record found - use fallback
          // Use grade from request (or student profile) + "Novice" expertise
          grade = grade || studentProfile.grade;
          expertise = 'Novice';
          
          // Convert to difficulty score
          const Grading = require('../utils/grading');
          difficultyLevel = Grading.getDifficultyScore(grade, expertise);

          sails.log.info(`Student ${userId}: No StudentTopicSkill found for topic=${primaryTopic}, using fallback: grade=${grade}, expertise=${expertise}, difficulty=${difficultyLevel}`);
        }

      } else if (['educator', 'admin'].includes(userRole)) {
        // Educators/Admins: Grade and expertise are REQUIRED
        const validGradeCodes = Grading.GRADES.map(g => g.code);
        if (!grade || !validGradeCodes.includes(grade)) {
          return res.status(400).json({
            error: 'Validation failed',
            message: `grade is required for educators/admins and must be a valid grade code (e.g. 'GRADE_6', 'UNDERGRAD_YEAR_1'). Valid values: ${validGradeCodes.join(', ')}`,
          });
        }

        if (!expertise) {
          return res.status(400).json({
            error: 'Validation failed',
            message: 'expertise is required for educators/admins (Novice, Beginner, Intermediate, Advanced, Expert)',
          });
        }

        // Validate expertise value
        
        const validExpertise = Grading.PROFICIENCIES;
        const normalizedExpertise = expertise.charAt(0).toUpperCase() + expertise.slice(1).toLowerCase();
        
        if (!validExpertise.includes(normalizedExpertise)) {
          return res.status(400).json({
            error: 'Validation failed',
            message: `expertise must be one of: ${validExpertise.join(', ')}`,
          });
        }

        // Convert grade + expertise to difficulty score (1-60)
        try {
          difficultyLevel = Grading.getDifficultyScore(grade, normalizedExpertise);
          expertise = normalizedExpertise; // Use normalized version
          
          sails.log.info(`${userRole} ${userId}: Converted grade=${grade}, expertise=${expertise} to difficulty=${difficultyLevel}`);
        } catch (error) {
          return res.status(400).json({
            error: 'Validation failed',
            message: error.message,
          });
        }
      }

      if (!topicContext || Object.keys(topicContext).length === 0) {
        topicContext = {
          topicId: resolvedTopic ? resolvedTopic.id : topicId || null,
          topicName: resolvedTopic ? resolvedTopic.name : null,
          description: resolvedTopic ? resolvedTopic.description : null,
          domain: resolvedTopic ? resolvedTopic.domain : null,
          gradeRange: resolvedTopic ? resolvedTopic.gradeRange : null,
          difficultyRange: resolvedTopic ? resolvedTopic.difficultyRange : null,
          subTopics: normalizedSubTopics.length > 0 ? normalizedSubTopics : undefined,
          relatedTopics: resolvedTopic ? resolvedTopic.relatedTopics : undefined,
          prerequisites: resolvedTopic ? resolvedTopic.prerequisites : undefined,
          tags: resolvedTopic ? resolvedTopic.tags : undefined,
        };
      }

      if (!studentContext || Object.keys(studentContext).length === 0) {
        if (studentProfile || topicSkill) {
          var gradeDetail = Grading.getGradeByCode(grade);
          studentContext = {
            studentId: studentProfile ? studentProfile.userId : userId,
            gradeCode: gradeDetail.code,
            gradeOrder:gradeDetail.order,
            expertiseLevel: "Novice",
            proficiencyLabel: "Novice",
            favoriteSubject: studentProfile ? studentProfile.favoriteSubject : undefined,
            skillLevel: topicSkill ? topicSkill.skillLevel : undefined,
            masteryPercentage: topicSkill ? topicSkill.masteryPercentage : undefined,
            confidenceScore: topicSkill ? topicSkill.confidenceScore : undefined,
            evidenceWindow: topicSkill ? topicSkill.evidenceWindow : undefined,
            practiceRecommendations: topicSkill ? topicSkill.practiceRecommendations : undefined,
          };
        }
      }

      if (!cohortContext || Object.keys(cohortContext).length === 0) {
        const ScenarioArchetypes = require('../../config/scenario_archetypes');
        difficultyLevel = Grading.getDifficultyScore(studentContext.gradeCode, studentContext.proficiencyLabel);

        const resolvedBias = scenarioArchetypeId
          ? ScenarioArchetypes.resolveScenarioBias(scenarioArchetypeId, difficultyLevel)
          : ScenarioArchetypes.resolveScenarioBias(difficultyLevel);

        cohortContext = {
          scenarioArchetypeId: scenarioArchetypeId || resolvedBias?.archetypeId || null,
          scenarioBias: scenarioArchetypeId ? resolvedBias : resolvedBias?.scenarioBias,
        };
      }

      assessmentContext = {
        ...(assessmentContext || {}),
        assessmentMode: assessmentContext?.assessmentMode || assessmentMode || sails.config.custom.assessmentMode || 'practice',
        requestedAssessmentType: assessmentType,
        questionTypeSelection: req.body.questionType ? 'explicit' : 'auto',
        preferredQuestionTypes,
        allowedQuestionTypes: questionTypeEnum,
      };

      // TODO: QUOTA CHECK FOR STUDENTS (Future Implementation)
      // if (userRole === 'student') {
      //   const hasQuota = await QuotaService.checkQuota(userId, 'generate-question');
      //   if (!hasQuota) {
      //     return res.status(403).json({
      //       error: 'Quota exceeded',
      //       message: 'You have reached your daily question generation limit',
      //       upgradeUrl: '/plans/upgrade'
      //     });
      //   }
      // }

      // Set metadata based on user role
      let questionMetadata = {
        generationType: 'ai',
        generatedBy: userRole,
        quotaDeducted: userRole === 'student', // Future: track quota
      };

      // Generate question using AI
      const resolvedTopicId = resolvedTopic ? resolvedTopic.id : (topicId || (normalizedTopics.length > 0 ? normalizedTopics[0] : null));
      const secondaryTopicIds = topics.filter(t => t !== resolvedTopicId && !normalizedSubTopics.includes(t));

      const question = await ProblemGenerationService.generateProblem({
        topics,
        topicId: resolvedTopicId,
        secondaryTopicIds,
        subTopics: normalizedSubTopics,
        domain,
        difficultyLevel,
        questionType,
        assessmentType: assessmentType,
        createdBy: userId,
        // Note: scenarioArchetypeId is handled internally by ProblemGenerationService
        // Users don't need to be aware of it
        language,
        temperature,
        studentContext,
        topicContext,
        cohortContext,
        assessmentContext,
        autoSave: false, // We'll save manually with role-based settings
      });

      // Get configuration for AI-generated questions
      const config = sails.config.custom.questionManagement;
      const autoApprove = config.autoApproveAIQuestions;
      const roleDefaults = config.aiGenerationDefaults[userRole] || config.aiGenerationDefaults.student;

      // Apply role-based defaults from config
      let questionData = {
        ...question,
        createdBy: userId,
        grade: grade, // Set the grade
        metadata: {
          ...question.metadata,
          ...questionMetadata,
          autoApproved: autoApprove,
        },
      };

      // Apply status and visibility from config
      if (autoApprove) {
        questionData.status = roleDefaults.status;
        questionData.visibility = roleDefaults.visibility;
        questionData.source = `AI Generated by ${userRole === 'admin' ? 'Admin' : userRole === 'educator' ? 'Educator' : 'Student'}`;
      } else {
        // If auto-approve is disabled, all AI questions start as draft
        questionData.status = 'draft';
        questionData.visibility = 'private';
        questionData.source = 'AI Generated (Pending Review)';
      }

      // Save to database
      const savedQuestion = await Question.create(questionData).fetch();

      // TODO: DEDUCT QUOTA FOR STUDENTS (Future Implementation)
      // if (userRole === 'student') {
      //   await QuotaService.deductQuota(userId, 'generate-question');
      // }

      return res.status(201).json({
        message: autoApprove 
          ? 'Question generated successfully'
          : 'Question generated and pending review',
        question: savedQuestion,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.generateQuestion:', error);

      if (error.name === 'ValidationError') {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.message,
          details: error.details,
        });
      }

      return res.status(500).json({
        error: 'Question generation failed',
        message: 'An error occurred while generating the question',
      });
    }
  },

  /**
   * Generate a question using AI (Simplified - No Student Context)
   *
   * POST /api/question/generate-simple
   *
   * AUTHORIZATION: All authenticated users
   *
   * DESCRIPTION:
   * Simplified question generation that doesn't require student profile or skill tracking.
   * Useful for educators/admins generating questions or testing question generation.
   * Grade and expertise must always be provided.
   *
   * REQUEST BODY:
   * {
   *   topics: ['fractions', 'decimals'],          // REQUIRED
   *   domain: 'Mathematics',                       // REQUIRED
   *   grade: 'GRADE_6',                           // REQUIRED (grade code)
   *   expertise: 'Intermediate',                   // REQUIRED (Novice|Beginner|Intermediate|Advanced|Expert)
   *   questionType: 'multiple-choice',             // REQUIRED
   *   assessmentType: 'traditional',               // REQUIRED
   *   language: 'en',                              // Optional
   *   topicContext: {},                            // Optional
   *   cohortContext: {},                           // Optional
   *   assessmentContext: {}                        // Optional
   * }
   *
   * RESPONSE:
   * {
   *   message: 'Question generated successfully',
   *   question: { ... }
   * }
   */
  generateQuestionSimple: async function (req, res) {
    try {
      // Check if user is authenticated
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'You must be logged in to generate questions',
        });
      }

      const userId = req.user.id;
      const userRole = req.user.role;

      // Extract and validate parameters
      let {
        topics,
        topicId,
        subTopic,
        subTopics,
        skills,
        domain,
        grade,
        expertise,
        questionType,
        assessmentType,
        assessmentMode,
        language = 'en',
        temperature,
        topicContext,
        cohortContext,
        scenarioArchetypeId,
        assessmentContext,
      } = req.body;

      const questionTypeEnum = Question?.attributes?.type?.validations?.isIn || [];
      const assessmentTypeEnum = Assessment?.attributes?.assessmentType?.validations?.isIn || [];
      const assessmentModeEnum = Assessment?.attributes?.mode?.validations?.isIn || [];
      const defaultAssessmentType = Assessment?.attributes?.assessmentType?.defaultsTo
        || assessmentTypeEnum[0]
        || 'hybrid';
      const defaultAssessmentMode = assessmentModeEnum.includes('practice')
        ? 'practice'
        : (assessmentModeEnum[0] || 'practice');
      if (!assessmentType) {
        assessmentType = defaultAssessmentType;
      }
      if (!assessmentMode) {
        assessmentMode = defaultAssessmentMode;
      }
      const preferredQuestionTypes = ['multiple-choice', 'short-answer', 'scenario'];

      const normalizedSubTopics = Array.isArray(subTopics)
        ? subTopics.filter(Boolean)
        : subTopic
          ? [subTopic]
          : [];

      const normalizedTopics = [
        ...(Array.isArray(topics) ? topics.filter(Boolean) : []),
        ...(topicId ? [topicId] : []),
        ...normalizedSubTopics,
      ];

      if (normalizedTopics.length > 0) {
        topics = Array.from(new Set(normalizedTopics));
      }

      const primaryTopicRef = topicId || (normalizedTopics.length > 0 ? normalizedTopics[0] : null);
      let resolvedTopic = null;

      if (primaryTopicRef) {
        resolvedTopic = await Topic.findOne({ id: primaryTopicRef });

        if (!resolvedTopic) {
          resolvedTopic = await Topic.findOne({ slug: primaryTopicRef })
            || await Topic.findOne({ name: primaryTopicRef });
        }
      }

      if (!domain && resolvedTopic && Array.isArray(resolvedTopic.domain) && resolvedTopic.domain.length > 0) {
        domain = resolvedTopic.domain[0];
      }

      if (!questionType) {
        const preferredPool = preferredQuestionTypes.filter((type) => questionTypeEnum.includes(type));
        const fallbackPool = questionTypeEnum.length > 0 ? questionTypeEnum : preferredQuestionTypes;
        const selectionPool = preferredPool.length > 0 ? preferredPool : fallbackPool;
        questionType = selectionPool[Math.floor(Math.random() * selectionPool.length)];
      }

      // Validate required fields
      if (!topics || !Array.isArray(topics) || topics.length === 0) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'topics is required and must be a non-empty array',
        });
      }

      if (!domain) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'domain is required',
        });
      }

      if (!assessmentTypeEnum.includes(assessmentType)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `assessmentType must be one of: ${assessmentTypeEnum.join(', ')}`,
        });
      }

      if (assessmentModeEnum.length > 0 && !assessmentModeEnum.includes(assessmentMode)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `assessmentMode must be one of: ${assessmentModeEnum.join(', ')}`,
        });
      }

      if (questionTypeEnum.length > 0 && !questionTypeEnum.includes(questionType)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `questionType must be one of: ${questionTypeEnum.join(', ')}`,
        });
      }

      // REQUIRED: Grade code (e.g. 'GRADE_6', 'UNDERGRAD_YEAR_1')
      const validGradeCodes = Grading.GRADES.map(g => g.code);
      if (!grade || !validGradeCodes.includes(grade)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `grade is required and must be a valid grade code (e.g. 'GRADE_6', 'UNDERGRAD_YEAR_1'). Valid values: ${validGradeCodes.join(', ')}`,
        });
      }

      // REQUIRED: Expertise (Novice, Beginner, Intermediate, Advanced, Expert)
      if (!expertise) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'expertise is required (Novice, Beginner, Intermediate, Advanced, Expert)',
        });
      }

      // Validate and normalize expertise value
      const validExpertise = Grading.PROFICIENCIES;
      const normalizedExpertise = expertise.charAt(0).toUpperCase() + expertise.slice(1).toLowerCase();
      
      if (!validExpertise.includes(normalizedExpertise)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `expertise must be one of: ${validExpertise.join(', ')}`,
        });
      }

      // Convert grade + expertise to difficulty score (1-60)
      let difficultyLevel;
      try {
        difficultyLevel = Grading.getDifficultyScore(grade, normalizedExpertise);
        expertise = normalizedExpertise; // Use normalized version
        
        sails.log.info(`Simple generation by ${userRole} ${userId}: Converted grade=${grade}, expertise=${expertise} to difficulty=${difficultyLevel}`);
      } catch (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.message,
        });
      }

      // Build topic context if not provided
      if (!topicContext || Object.keys(topicContext).length === 0) {
        topicContext = {
          topicId: resolvedTopic ? resolvedTopic.id : topicId || null,
          topicName: resolvedTopic ? resolvedTopic.name : null,
          description: resolvedTopic ? resolvedTopic.description : null,
          domain: resolvedTopic ? resolvedTopic.domain : null,
          gradeRange: resolvedTopic ? resolvedTopic.gradeRange : null,
          difficultyRange: resolvedTopic ? resolvedTopic.difficultyRange : null,
          subTopics: normalizedSubTopics.length > 0 ? normalizedSubTopics : undefined,
          relatedTopics: resolvedTopic ? resolvedTopic.relatedTopics : undefined,
          prerequisites: resolvedTopic ? resolvedTopic.prerequisites : undefined,
          tags: resolvedTopic ? resolvedTopic.tags : undefined,
        };
      }

      // Build student context (simplified - no actual student data)
      const gradeDetail = Grading.getGradeByCode(grade);
      const studentContext = {
        studentId: userId,
        gradeCode: gradeDetail.code,
        gradeOrder: gradeDetail.order,
        expertiseLevel: normalizedExpertise,
        proficiencyLabel: normalizedExpertise,
      };

      // Build cohort context
      if (!cohortContext || Object.keys(cohortContext).length === 0) {
        const ScenarioArchetypes = require('../../config/scenario_archetypes');
        const resolvedBias = scenarioArchetypeId
          ? ScenarioArchetypes.resolveScenarioBias(scenarioArchetypeId, difficultyLevel)
          : ScenarioArchetypes.resolveScenarioBias(difficultyLevel);

        cohortContext = {
          scenarioArchetypeId: scenarioArchetypeId || resolvedBias?.archetypeId || null,
          scenarioBias: scenarioArchetypeId ? resolvedBias : resolvedBias?.scenarioBias,
        };
      }

      // Build assessment context
      assessmentContext = {
        ...(assessmentContext || {}),
        assessmentMode: assessmentContext?.assessmentMode || assessmentMode || sails.config.custom.assessmentMode || 'practice',
        requestedAssessmentType: assessmentType,
        questionTypeSelection: req.body.questionType ? 'explicit' : 'auto',
        preferredQuestionTypes,
        allowedQuestionTypes: questionTypeEnum,
      };

      // Set metadata based on user role
      let questionMetadata = {
        generationType: 'ai',
        generatedBy: userRole,
        generationMode: 'simple', // Indicates this was generated without student context
      };

      // Generate question using AI
      const resolvedTopicId = resolvedTopic ? resolvedTopic.id : (topicId || (normalizedTopics.length > 0 ? normalizedTopics[0] : null));
      const secondaryTopicIds = topics.filter(t => t !== resolvedTopicId && !normalizedSubTopics.includes(t));

      const question = await ProblemGenerationService.generateProblem({
        topics,
        topicId: resolvedTopicId,
        secondaryTopicIds,
        subTopics: normalizedSubTopics,
        domain,
        difficultyLevel,
        questionType,
        assessmentType: assessmentType,
        createdBy: userId,
        language,
        temperature,
        studentContext,
        topicContext,
        cohortContext,
        assessmentContext,
        autoSave: false, // We'll save manually with role-based settings
      });

      // Get configuration for AI-generated questions
      const config = sails.config.custom.questionManagement;
      const autoApprove = config.autoApproveAIQuestions;
      const roleDefaults = config.aiGenerationDefaults[userRole] || config.aiGenerationDefaults.student;

      // Apply role-based defaults from config
      let questionData = {
        ...question,
        createdBy: userId,
        grade: grade, // Set the grade
        metadata: {
          ...question.metadata,
          ...questionMetadata,
          autoApproved: autoApprove,
        },
      };

      // Apply status and visibility from config
      if (autoApprove) {
        questionData.status = roleDefaults.status;
        questionData.visibility = roleDefaults.visibility;
        questionData.source = `AI Generated (Simple) by ${userRole === 'admin' ? 'Admin' : userRole === 'educator' ? 'Educator' : 'Student'}`;
      } else {
        // If auto-approve is disabled, all AI questions start as draft
        questionData.status = 'draft';
        questionData.visibility = 'private';
        questionData.source = 'AI Generated (Simple - Pending Review)';
      }

      // Save to database
      const savedQuestion = await Question.create(questionData).fetch();

      return res.status(201).json({
        message: autoApprove 
          ? 'Question generated successfully'
          : 'Question generated and pending review',
        question: savedQuestion,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.generateQuestionSimple:', error);

      if (error.name === 'ValidationError') {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.message,
          details: error.details,
        });
      }

      return res.status(500).json({
        error: 'Question generation failed',
        message: 'An error occurred while generating the question',
      });
    }
  },

  // ========================================================================
  // MANUAL CREATION (Educators, Admins)
  // ========================================================================

  /**
   * Create a question manually
   *
   * POST /api/question/create
   *
   * AUTHORIZATION: Educators, Admins only
   *
   * REQUEST BODY:
   * {
   *   title: 'Q3.5 - Fraction Addition',
   *   type: 'multiple-choice',
   *   problemStatement: 'What is 1/2 + 1/4?',
   *   context: 'Optional context...',
   *   instructions: 'Select the correct answer',
   *   answerOptions: [...],
   *   correctAnswer: {...},
   *   domain: 'Mathematics',
   *   topics: ['fractions'],
   *   grade: 3,                               // REQUIRED (1-12)
   *   expertise: 'Intermediate',              // REQUIRED (Novice|Beginner|Intermediate|Advanced|Expert)
   *   estimatedTimeMinutes: 2,
   *   ... (all other Question model fields)
   * }
   *
   * RESPONSE:
   * {
   *   message: 'Question created successfully as draft',
   *   question: { ... }
   * }
   */
  createQuestion: async function (req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;

      // Authorization: Only educators and admins
      if (!['educator', 'admin'].includes(userRole)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Only educators and admins can manually create questions',
        });
      }

      // Extract question data from request
      const questionData = req.body;

      // Validate required fields
      if (!questionData.title) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'title is required',
        });
      }

      if (!questionData.type) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'type is required',
        });
      }

      if (!questionData.problemStatement) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'problemStatement is required',
        });
      }

      if (!questionData.correctAnswer) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'correctAnswer is required',
        });
      }

      if (!questionData.domain) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'domain is required',
        });
      }

      // REQUIRED: Grade code (e.g. 'GRADE_6', 'UNDERGRAD_YEAR_1')
      const Grading = require('../utils/grading');
      const validGradeCodes = Grading.GRADES.map(g => g.code);
      if (!questionData.grade || !validGradeCodes.includes(questionData.grade)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `grade is required and must be a valid grade code (e.g. 'GRADE_6', 'UNDERGRAD_YEAR_1'). Valid values: ${validGradeCodes.join(', ')}`,
        });
      }

      // REQUIRED: Expertise (Novice, Beginner, Intermediate, Advanced, Expert)
      if (!questionData.expertise) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'expertise is required (Novice, Beginner, Intermediate, Advanced, Expert)',
        });
      }

      // Validate and convert expertise to difficulty level
      const validExpertise = Grading.PROFICIENCIES;
      const normalizedExpertise = questionData.expertise.charAt(0).toUpperCase() + questionData.expertise.slice(1).toLowerCase();
      
      if (!validExpertise.includes(normalizedExpertise)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: `expertise must be one of: ${validExpertise.join(', ')}`,
        });
      }

      // Convert grade + expertise to difficulty level (1-60)
      let difficultyLevel;
      try {
        difficultyLevel = Grading.getDifficultyScore(questionData.grade, normalizedExpertise);
        sails.log.info(`Manual create: Converted grade=${questionData.grade}, expertise=${normalizedExpertise} to difficulty=${difficultyLevel}`);
      } catch (error) {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.message,
        });
      }

      // Get configuration for manual questions
      const config = sails.config.custom.questionManagement.manualCreationDefaults;

      // Apply role-based defaults for manual creation
      const newQuestion = {
        ...questionData,
        createdBy: userId,
        difficultyLevel: difficultyLevel,  // Set converted difficulty level
        status: config.status,              // Always 'draft' from config
        visibility: config.visibility,      // Always 'private' from config
        source: questionData.source || 'Manual Creation',
        metadata: {
          ...(questionData.metadata || {}),
          generationType: 'manual',
          createdByRole: userRole,
          expertise: normalizedExpertise, // Store expertise for reference
        },
      };

      // Create question
      const savedQuestion = await Question.create(newQuestion).fetch();

      return res.status(201).json({
        message: 'Question created successfully as draft. Use activate endpoint to make it available.',
        question: savedQuestion,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.createQuestion:', error);

      if (error.name === 'ValidationError' || error.name === 'UsageError') {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.message,
          details: error.details || error.invalidAttributes,
        });
      }

      return res.status(500).json({
        error: 'Question creation failed',
        message: 'An error occurred while creating the question',
      });
    }
  },

  // ========================================================================
  // ACTIVATION (Educators, Admins)
  // ========================================================================

  /**
   * Activate a draft question
   *
   * POST /api/question/:id/activate
   *
   * AUTHORIZATION: Educators, Admins only (creator or admin)
   *
   * RESPONSE:
   * {
   *   message: 'Question activated successfully',
   *   question: { ... }
   * }
   */
  activateQuestion: async function (req, res) {
    try {
      const questionId = req.param('id');
      const userId = req.user.id;
      const userRole = req.user.role;

      // Authorization: Only educators and admins
      if (!['educator', 'admin'].includes(userRole)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Only educators and admins can activate questions',
        });
      }

      // Find question
      const question = await Question.findOne({ id: questionId });

      if (!question) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Question not found',
        });
      }

      // Check if user has permission (creator or admin)
      if (question.createdBy !== userId && userRole !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You can only activate your own questions',
        });
      }

      // Check if question is in draft status
      if (question.status !== 'draft') {
        return res.status(400).json({
          error: 'Invalid operation',
          message: `Cannot activate question with status: ${question.status}. Only draft questions can be activated.`,
        });
      }

      // Activate question
      const updatedQuestion = await Question.updateOne({ id: questionId })
        .set({
          status: 'active',
          visibility: 'shared', // Make it shared when activated
          metadata: {
            ...question.metadata,
            activatedAt: new Date().toISOString(),
            activatedBy: userId,
          },
        });

      return res.json({
        message: 'Question activated successfully',
        question: updatedQuestion,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.activateQuestion:', error);
      return res.status(500).json({
        error: 'Activation failed',
        message: 'An error occurred while activating the question',
      });
    }
  },

  // ========================================================================
  // DEACTIVATION (Educators, Admins)
  // ========================================================================

  /**
   * Deactivate a question
   *
   * POST /api/question/:id/deactivate
   *
   * AUTHORIZATION: Educators, Admins only (creator or admin)
   *
   * DEACTIVATION RULES:
   * - Question becomes inactive (not available for new attempts)
   * - Original content preserved (immutable)
   * - Viewable by educators and students who attempted it
   * - Cannot be reactivated if it has attempts
   *
   * RESPONSE:
   * {
   *   message: 'Question deactivated successfully',
   *   question: { ... }
   * }
   */
  deactivateQuestion: async function (req, res) {
    try {
      const questionId = req.param('id');
      const userId = req.user.id;
      const userRole = req.user.role;
      const { reason } = req.body;

      // Authorization: Only educators and admins
      if (!['educator', 'admin'].includes(userRole)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Only educators and admins can deactivate questions',
        });
      }

      // Find question
      const question = await Question.findOne({ id: questionId });

      if (!question) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Question not found',
        });
      }

      // Check if user has permission (creator or admin)
      if (question.createdBy !== userId && userRole !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You can only deactivate your own questions',
        });
      }

      // Check if already inactive
      if (question.status === 'inactive') {
        return res.status(400).json({
          error: 'Invalid operation',
          message: 'Question is already inactive',
        });
      }

      // Check if question has attempts (to determine immutability)
      const hasAttempts = await AnswerSnapshot.count({ questionId: questionId });

      // Deactivate question
      const updatedQuestion = await Question.updateOne({ id: questionId })
        .set({
          status: 'inactive',
          metadata: {
            ...question.metadata,
            deactivatedAt: new Date().toISOString(),
            deactivatedBy: userId,
            deactivationReason: reason || 'No reason provided',
            hasAttempts: hasAttempts > 0,
            immutable: hasAttempts > 0, // Mark as immutable if has attempts
          },
        });

      return res.json({
        message: 'Question deactivated successfully',
        question: updatedQuestion,
        info: hasAttempts > 0
          ? 'Question has been attempted and is now immutable. It will remain viewable to students who attempted it.'
          : 'Question can be reactivated or deleted as it has no attempts.',
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.deactivateQuestion:', error);
      return res.status(500).json({
        error: 'Deactivation failed',
        message: 'An error occurred while deactivating the question',
      });
    }
  },

  // ========================================================================
  // UPDATE (Educators, Admins)
  // ========================================================================

  /**
   * Update a question
   *
   * PUT /api/question/:id
   *
   * AUTHORIZATION: Educators, Admins only (creator or admin)
   *
   * IMMUTABILITY RULES:
   * - Questions with attempts CANNOT be edited
   * - Can only update draft questions without attempts
   * - Once attempted, question must be deactivated instead
   *
   * RESPONSE:
   * {
   *   message: 'Question updated successfully',
   *   question: { ... }
   * }
   */
  updateQuestion: async function (req, res) {
    try {
      const questionId = req.param('id');
      const userId = req.user.id;
      const userRole = req.user.role;

      // Authorization: Only educators and admins
      if (!['educator', 'admin'].includes(userRole)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Only educators and admins can update questions',
        });
      }

      // Find question
      const question = await Question.findOne({ id: questionId });

      if (!question) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Question not found',
        });
      }

      // Check if user has permission (creator or admin)
      if (question.createdBy !== userId && userRole !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You can only update your own questions',
        });
      }

      // IMMUTABILITY CHECK: Cannot edit questions with attempts
      const attemptCount = await AnswerSnapshot.count({ questionId: questionId });

      if (attemptCount > 0) {
        return res.status(403).json({
          error: 'Immutable question',
          message: 'This question has been attempted and cannot be edited. You can deactivate it instead.',
          attemptCount: attemptCount,
        });
      }

      // Extract update data
      const updateData = req.body;

      // Prevent updating protected fields
      delete updateData.id;
      delete updateData.createdBy;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      // Update metadata
      updateData.metadata = {
        ...question.metadata,
        ...(updateData.metadata || {}),
        lastEditedAt: new Date().toISOString(),
        lastEditedBy: userId,
      };

      // Update version
      updateData.version = (question.version || 1) + 1;

      // Update question
      const updatedQuestion = await Question.updateOne({ id: questionId })
        .set(updateData);

      return res.json({
        message: 'Question updated successfully',
        question: updatedQuestion,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.updateQuestion:', error);

      if (error.name === 'ValidationError' || error.name === 'UsageError') {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.message,
          details: error.details || error.invalidAttributes,
        });
      }

      return res.status(500).json({
        error: 'Update failed',
        message: 'An error occurred while updating the question',
      });
    }
  },

  // ========================================================================
  // DELETE (Educators, Admins)
  // ========================================================================

  /**
   * Delete a question
   *
   * DELETE /api/question/:id
   *
   * AUTHORIZATION: Educators, Admins only (creator or admin)
   *
   * DELETION RULES:
   * - Can ONLY delete questions with NO attempts
   * - Questions with attempts must be deactivated instead
   * - Permanent deletion (cannot be undone)
   *
   * RESPONSE:
   * {
   *   message: 'Question deleted successfully'
   * }
   */
  deleteQuestion: async function (req, res) {
    try {
      const questionId = req.param('id');
      const userId = req.user.id;
      const userRole = req.user.role;

      // Authorization: Only educators and admins
      if (!['educator', 'admin'].includes(userRole)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Only educators and admins can delete questions',
        });
      }

      // Find question
      const question = await Question.findOne({ id: questionId });

      if (!question) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Question not found',
        });
      }

      // Check if user has permission (creator or admin)
      if (question.createdBy !== userId && userRole !== 'admin') {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You can only delete your own questions',
        });
      }

      // IMMUTABILITY CHECK: Cannot delete questions with attempts
      const attemptCount = await AnswerSnapshot.count({ questionId: questionId });

      if (attemptCount > 0) {
        return res.status(403).json({
          error: 'Cannot delete',
          message: 'This question has been attempted and cannot be deleted. You can deactivate it instead.',
          attemptCount: attemptCount,
        });
      }

      // Delete question (only if no attempts)
      await Question.destroyOne({ id: questionId });

      return res.json({
        message: 'Question deleted successfully',
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.deleteQuestion:', error);
      return res.status(500).json({
        error: 'Deletion failed',
        message: 'An error occurred while deleting the question',
      });
    }
  },

  // ========================================================================
  // RETRIEVAL (Students, Educators, Admins)
  // ========================================================================

  /**
   * Get a single question
   *
   * GET /api/question/:id
   *
   * AUTHORIZATION: All authenticated users
   *
   * VISIBILITY RULES:
   * - Public questions: Visible to everyone
   * - Shared questions: Visible to educators and admins
   * - Private questions: Visible to creator only
   * - Inactive questions: Visible to creator, admin, and students who attempted it
   *
   * RESPONSE:
   * {
   *   question: { ... }
   * }
   */
  getQuestion: async function (req, res) {
    try {
      const questionId = req.param('id');
      const isAuthenticated = req.user !== undefined;
      const userId   = isAuthenticated ? req.user.id   : null;
      const userRole = isAuthenticated ? req.user.role : 'public';

      // Find question
      const question = await Question.findOne({ id: questionId });

      if (!question) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Question not found',
        });
      }

      // Check visibility permissions
      let hasAccess = false;

      // Public questions: visible to everyone
      if (question.visibility === 'public' && question.status === 'active') {
        hasAccess = true;
      }

      // Shared questions: visible to educators and admins
      if (question.visibility === 'shared' && ['educator', 'admin'].includes(userRole)) {
        hasAccess = true;
      }

      // Private questions: visible to creator only
      if (question.createdBy === userId) {
        hasAccess = true;
      }

      // Admins: can see everything
      if (userRole === 'admin') {
        hasAccess = true;
      }

      // Inactive questions: visible to students who attempted it
      if (question.status === 'inactive') {
        const hasAttempted = await AnswerSnapshot.count({
          questionId: questionId,
          studentId: userId,
        });
        if (hasAttempted > 0 || ['educator', 'admin'].includes(userRole)) {
          hasAccess = true;
        }
      }

      if (!hasAccess) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You do not have permission to view this question',
        });
      }

      return res.json({
        question: question,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.getQuestion:', error);
      return res.status(500).json({
        error: 'Retrieval failed',
        message: 'An error occurred while retrieving the question',
      });
    }
  },

  /**
   * List questions
   *
   * GET /api/questions
   *
   * AUTHORIZATION: Public (shows only public questions) or Authenticated (shows based on role)
   *
   * QUERY PARAMETERS:
   * - domain: Filter by domain
   * - topics: Filter by topics (comma-separated)
   * - topicId: Filter by specific topic ID
   * - grade: Filter by grade level
   * - subTopic: Filter by sub-topic name
   * - difficultyMin: Minimum difficulty (1-60)
   * - difficultyMax: Maximum difficulty (1-60)
   * - type: Question type
   * - status: Question status (authenticated users only)
   * - visibility: Question visibility (authenticated users only)
   * - createdBy: Filter by creator (authenticated users only)
   * - page: Page number (default: 1)
   * - limit: Number of results per page (default: 20, max: 100)
   *
   * RESPONSE:
   * {
   *   questions: [ ... ],
   *   pagination: {
   *     total: 42,
   *     page: 1,
   *     limit: 20,
   *     totalPages: 3
   *   }
   * }
   */
  listQuestions: async function (req, res) {
    try {
      // Check if user is authenticated (optional)
      const isAuthenticated = req.user && req.user.id;
      const userId = isAuthenticated ? req.user.id : null;
      const userRole = isAuthenticated ? req.user.role : 'public';

      // Parse query parameters
      const {
        domain,
        topics,
        topicId,
        grade,
        subTopic,
        difficultyMin,
        difficultyMax,
        type,
        status,
        visibility,
        createdBy,
        page = 1,
        limit = 20,
      } = req.query;

      // Build query criteria
      let criteria = {};

      // Role-based visibility filtering
      if (!isAuthenticated) {
        // Public users see only: public active questions
        criteria.visibility = 'public';
        criteria.status = 'active';
      } else if (userRole === 'student') {
        // Students see: public active questions OR their own questions
        criteria.or = [
          { visibility: 'public', status: 'active' },
          { createdBy: userId },
        ];
      } else if (userRole === 'educator') {
        // Educators see: public questions, shared questions, their own questions
        criteria.or = [
          { visibility: 'public' },
          { visibility: 'shared' },
          { createdBy: userId },
        ];
      }
      // Admins see everything (no visibility filter)

      // Apply filters

      // topicId: exact match on primary topic
      if (topicId) {
        criteria.topicId = topicId;
      }

      // grade: maps to targetGrade (grade code string from grading.js) in the Question model.
      // Accepts either a grade code ("GRADE_6") or a numeric order ("6" / 6).
      if (grade) {
        const numericOrder = parseInt(grade, 10);
        if (!isNaN(numericOrder)) {
          // Numeric grade order → look up the code (e.g. 6 → "GRADE_6")
          const gradeEntry = Grading.GRADES.find(g => g.order === numericOrder);
          criteria.targetGrade = gradeEntry ? gradeEntry.code : grade;
        } else {
          // Already a code string — use as-is
          criteria.targetGrade = grade;
        }
      }

      // subTopic: model stores subTopics as a JSON array;
      // passing a scalar to Waterline/MongoDB queries "array contains value"
      if (subTopic) {
        criteria.subTopics = subTopic;
      }

      // topics: search across secondaryTopicIds array
      if (topics) {
        const topicList = topics.split(',').map(t => t.trim());
        // For a single extra topic use direct equality (array contains);
        // for multiple, we can only filter on the first in standard Waterline
        if (topicList.length === 1) {
          criteria.secondaryTopicIds = topicList[0];
        }
      }

      // domain is not a Question model attribute — filter via tags instead
      if (domain) {
        criteria.tags = { contains: domain };
      }

      if (difficultyMin || difficultyMax) {
        criteria.difficultyLevel = {};
        if (difficultyMin) criteria.difficultyLevel['>='] = parseInt(difficultyMin);
        if (difficultyMax) criteria.difficultyLevel['<='] = parseInt(difficultyMax);
      }

      if (type) {
        criteria.type = type;
      }

      // Educators/Admins only filters (authenticated users only)
      if (isAuthenticated && ['educator', 'admin'].includes(userRole)) {
        if (status) {
          criteria.status = status;
        }
        if (visibility) {
          criteria.visibility = visibility;
        }
        if (createdBy) {
          criteria.createdBy = createdBy;
        }
      }

      // Validate and limit pagination
      const parsedPage = Math.max(parseInt(page) || 1, 1);
      const parsedLimit = Math.min(parseInt(limit) || 20, 100);
      const parsedSkip = (parsedPage - 1) * parsedLimit;

      // Query questions
      const questions = await Question.find({
        where: criteria,
        limit: parsedLimit,
        skip: parsedSkip,
        sort: 'createdAt DESC',
      });

      // Get total count
      const total = await Question.count(criteria);
      const totalPages = Math.ceil(total / parsedLimit);

      return res.json({
        questions,
        pagination: {
          total,
          page: parsedPage,
          limit: parsedLimit,
          totalPages,
          hasNext: parsedPage < totalPages,
          hasPrev: parsedPage > 1,
        },
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.listQuestions:', error);
      return res.status(500).json({
        error: 'Retrieval failed',
        message: 'An error occurred while retrieving questions',
      });
    }
  },

  // ========================================================================
  // ANSWER SUBMISSION
  // ========================================================================

  /**
   * Submit an answer to a question
   *
   * POST /api/question/:id/attempt
   *
   * REQUEST BODY:
   * {
   *   answer: {
   *     selectedId?: string,                 // multiple-choice
   *     selectedIds?: string[],              // multiple-select
   *     boolValue?: boolean,                 // true-false
   *     text?: string,                       // short-answer, essay, fill-blank, scenario, …
   *     numericValue?: string,               // numeric
   *     matchPairs?: Record<string, string>, // matching: promptId → responseId
   *     sequence?: string[],                 // ordering
   *     code?: string,                       // code*
   *   },
   *   solutionText?: string,     // optional override for human-readable summary
   *   timeSpentSeconds?: number, // seconds the student spent on the question
   *   startedAt?: string,        // ISO date string when the question was opened
   * }
   *
   * RESPONSE:
   * {
   *   success: true,
   *   attemptId: string,
   *   attemptNumber: number,
   *   message: string,
   * }
   */
  submitAnswer: async function (req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'You must be logged in to submit an answer',
        });
      }

      const userId     = req.user.id;
      const questionId = req.params.id;
      const { answer, solutionText, timeSpentSeconds, startedAt } = req.body;

      // Validate question exists and is active
      const question = await Question.findOne({ id: questionId });
      if (!question) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Question not found',
        });
      }

      if (question.status !== 'active') {
        return res.status(400).json({
          error: 'Invalid question',
          message: 'This question is not currently active',
        });
      }

      // Validate answer object provided
      if (!answer || typeof answer !== 'object') {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'answer is required and must be an object',
        });
      }

      // Build structuredAnswers based on question type
      let structuredAnswers = {};
      const qType = question.type;

      switch (qType) {
        case 'multiple-choice': {
          if (!answer.selectedId) {
            return res.status(400).json({ error: 'Validation failed', message: 'selectedId is required for multiple-choice questions' });
          }
          const opt = (question.answerOptions || []).find(o => o.id === answer.selectedId);
          structuredAnswers = { selectedId: answer.selectedId, selectedText: opt ? opt.text : '' };
          break;
        }
        case 'multiple-select': {
          if (!Array.isArray(answer.selectedIds) || answer.selectedIds.length === 0) {
            return res.status(400).json({ error: 'Validation failed', message: 'selectedIds is required for multiple-select questions' });
          }
          const opts = (question.answerOptions || []).filter(o => answer.selectedIds.includes(o.id));
          structuredAnswers = { selectedIds: answer.selectedIds, selectedTexts: opts.map(o => o.text) };
          break;
        }
        case 'true-false': {
          if (answer.boolValue === undefined || answer.boolValue === null) {
            return res.status(400).json({ error: 'Validation failed', message: 'boolValue is required for true-false questions' });
          }
          structuredAnswers = { value: Boolean(answer.boolValue) };
          break;
        }
        case 'numeric': {
          if (answer.numericValue === undefined || answer.numericValue === '') {
            return res.status(400).json({ error: 'Validation failed', message: 'numericValue is required for numeric questions' });
          }
          structuredAnswers = {
            value: parseFloat(answer.numericValue),
            unit: answer.unit || '',
            workShown: answer.workShown || '',
          };
          break;
        }
        case 'matching': {
          if (!answer.matchPairs || typeof answer.matchPairs !== 'object') {
            return res.status(400).json({ error: 'Validation failed', message: 'matchPairs is required for matching questions' });
          }
          structuredAnswers = {
            pairs: Object.entries(answer.matchPairs).map(([promptId, responseId]) => ({ promptId, responseId })),
          };
          break;
        }
        case 'ordering': {
          if (!Array.isArray(answer.sequence) || answer.sequence.length === 0) {
            return res.status(400).json({ error: 'Validation failed', message: 'sequence is required for ordering questions' });
          }
          structuredAnswers = { sequence: answer.sequence };
          break;
        }
        case 'code':
        case 'code-completion':
        case 'code-correction':
        case 'code-review':
        case 'debugging':
        case 'refactoring': {
          if (!answer.code) {
            return res.status(400).json({ error: 'Validation failed', message: 'code is required for code questions' });
          }
          structuredAnswers = {
            code: answer.code,
            language: answer.language || question.language || 'unknown',
            executionOutput: answer.executionOutput || '',
          };
          break;
        }
        default: {
          // essay, short-answer, fill-blank, scenario, scenario-analysis, system-design, interactive
          if (!answer.text) {
            return res.status(400).json({ error: 'Validation failed', message: 'text is required for this question type' });
          }
          const words = answer.text.trim().split(/\s+/).filter(Boolean).length;
          structuredAnswers = { text: answer.text, wordCount: words };
          break;
        }
      }

      // Build solution text (human-readable summary of the answer)
      const resolvedSolutionText = solutionText || _buildSolutionText(qType, structuredAnswers);

      // Get next attempt number via model custom method
      const attemptNumber = await AnswerSnapshot.getNextAttemptNumber(userId, questionId);

      // Build submission timestamps
      const now = new Date().toISOString();
      const submissionTimestamps = {
        startedAt: startedAt || now,
        submittedAt: now,
        timeSpentSeconds: timeSpentSeconds || 0,
      };

      // Create the AnswerSnapshot record
      const snapshot = await AnswerSnapshot.create({
        problemId: questionId,
        userId,
        attemptNumber,
        response: {
          solutionText: resolvedSolutionText,
          structuredAnswers,
          selectedTechniques: [],
          clarificationInteractions: [],
          submissionTimestamps,
        },
        assessmentId: req.body.assessmentId || null,
        responseType: 'traditional',
        submissionStatus: 'submitted',
        deviceInfo: {},
        clientMetadata: {},
      }).fetch();

      // Fire-and-forget AI evaluation (non-blocking — do not await)
      ResponseEvaluationService.evaluateResponse({ answerSnapshotId: snapshot.id })
        .catch(err => sails.log.error('ResponseEvaluationService.evaluateResponse error (non-blocking):', err));

      // Fire-and-forget cognitive pipeline: ThinkingProfileSnapshot → AdaptiveSkillUpdate
      CognitiveProcessingService.enqueue(snapshot.id);

      

      return res.json({
        success: true,
        attemptId: snapshot.id,
        attemptNumber: snapshot.attemptNumber,
        message: 'Answer submitted successfully',
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.submitAnswer:', error);
      return res.status(500).json({
        error: 'Submission failed',
        message: 'An error occurred while submitting your answer',
      });
    }
  },

  // ========================================================================
  // ANSWER PROCESSING
  // ========================================================================

  /**
   * Process answer evaluation and cognitive pipeline for an existing answer snapshot
   *
   * POST /api/question/process-answer/:answerSnapshotId
   *
   * AUTHORIZATION: Authenticated users (student who submitted, educators, admins)
   *
   * DESCRIPTION:
   * Triggers the AI evaluation and cognitive processing pipeline for an answer snapshot.
   * This is useful for:
   * - Re-processing answers after system updates
   * - Manual triggering of evaluation for failed attempts
   * - Testing and debugging evaluation logic
   *
   * RESPONSE:
   * {
   *   success: true,
   *   message: 'Answer processing initiated',
   *   answerSnapshotId: string
   * }
   */
  processAnswer: async function (req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'You must be logged in to process answers',
        });
      }

      const userId = req.user.id;
      const userRole = req.user.role;
      const answerSnapshotId = req.params.answerSnapshotId || req.body.answerSnapshotId;

      // Validate answerSnapshotId provided
      if (!answerSnapshotId) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'answerSnapshotId is required',
        });
      }

      // Find the answer snapshot
      const snapshot = await AnswerSnapshot.findOne({ id: answerSnapshotId });
      
      if (!snapshot) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Answer snapshot not found',
        });
      }

      // Authorization: Only the student who submitted, educators, or admins can process
      if (snapshot.userId !== userId && !['educator', 'admin'].includes(userRole)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You do not have permission to process this answer',
        });
      }

      // Fire-and-forget cognitive pipeline: ThinkingProfileSnapshot → AdaptiveSkillUpdate
      CognitiveProcessingService.enqueue(snapshot.id);

      sails.log.info(`Answer processing initiated for snapshot ${snapshot.id} by user ${userId}`);

      return res.json({
        success: true,
        message: 'Answer processing initiated',
        answerSnapshotId: snapshot.id,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.processAnswer:', error);
      return res.status(500).json({
        error: 'Processing failed',
        message: 'An error occurred while processing the answer',
      });
    }
  },

};

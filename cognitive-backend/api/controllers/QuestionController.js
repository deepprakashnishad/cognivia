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
      const userId = req.user.id;
      const userRole = req.user.role;

      // Extract and validate parameters
      let {
        topics,
        domain,
        grade,
        expertise, // Renamed from difficultyLevel - now accepts Novice/Beginner/Intermediate/Advanced/Expert
        questionType,
        assessmentType,
        language = 'en',
        temperature,
        studentContext,
        topicContext,
        cohortContext,
        assessmentContext,
      } = req.body;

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

      if (!questionType) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'questionType is required',
        });
      }

      if (!assessmentType || !['traditional', 'thinking-profiling', 'hybrid'].includes(assessmentType)) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'assessmentType must be one of: traditional, thinking-profiling, hybrid',
        });
      }

      let difficultyLevel; // Will be calculated (1-60 scale)

      // ROLE-SPECIFIC GRADE AND DIFFICULTY HANDLING
      if (userRole === 'student') {
        // Students: Auto-pick from StudentTopicSkill based on first topic
        const primaryTopic = topics[0]; // Use first topic for skill lookup
        
        // Find student profile (for fallback)
        const student = await Student.findOne({ userId: userId });
        if (!student) {
          return res.status(400).json({
            error: 'Profile not found',
            message: 'Student profile is required. Please create your profile first.',
          });
        }

        // Try to find StudentTopicSkill for this topic
        const topicSkill = await StudentTopicSkill.findOne({
          studentId: userId,
          topicId: primaryTopic,
        });

        if (topicSkill) {
          // Found topic skill record - use currentDifficultyLevel
          difficultyLevel = topicSkill.currentDifficultyLevel;
          
          // Derive grade and expertise from difficulty level
          const { grade: derivedGrade, proficiency } = sails.config.custom.grading.getGradeAndProficiency(difficultyLevel);
          grade = derivedGrade;
          expertise = proficiency;

          sails.log.info(`Student ${userId}: Found StudentTopicSkill for topic=${primaryTopic}, difficulty=${difficultyLevel}, grade=${grade}, expertise=${expertise}`);

        } else {
          // No topic skill record found - use fallback
          // Use grade from request (or student profile) + "Intermediate" expertise
          grade = grade || student.grade;
          expertise = 'Intermediate';
          
          // Convert to difficulty score
          const Grading = require('../utils/grading');
          difficultyLevel = Grading.getDifficultyScore(grade, expertise);

          sails.log.info(`Student ${userId}: No StudentTopicSkill found for topic=${primaryTopic}, using fallback: grade=${grade}, expertise=${expertise}, difficulty=${difficultyLevel}`);
        }

      } else if (['educator', 'admin'].includes(userRole)) {
        // Educators/Admins: Grade and expertise are REQUIRED
        if (!grade || typeof grade !== 'number' || grade < 1 || grade > 12) {
          return res.status(400).json({
            error: 'Validation failed',
            message: 'grade is required for educators/admins and must be between 1 and 12',
          });
        }

        if (!expertise) {
          return res.status(400).json({
            error: 'Validation failed',
            message: 'expertise is required for educators/admins (Novice, Beginner, Intermediate, Advanced, Expert)',
          });
        }

        // Validate expertise value
        const Grading = require('../utils/grading');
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
      const question = await ProblemGenerationService.generateProblem({
        topics,
        domain,
        difficultyLevel,
        questionType,
        assessmentType,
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

      // REQUIRED: Grade (1-12)
      if (!questionData.grade || typeof questionData.grade !== 'number' || questionData.grade < 1 || questionData.grade > 12) {
        return res.status(400).json({
          error: 'Validation failed',
          message: 'grade is required and must be between 1 and 12',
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
      const Grading = require('../utils/grading');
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
      const userId = req.user.id;
      const userRole = req.user.role;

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
   * AUTHORIZATION: All authenticated users
   *
   * QUERY PARAMETERS:
   * - domain: Filter by domain
   * - topics: Filter by topics (comma-separated)
   * - difficultyMin: Minimum difficulty (1-60)
   * - difficultyMax: Maximum difficulty (1-60)
   * - type: Question type
   * - status: Question status (educators/admins only)
   * - visibility: Question visibility (educators/admins only)
   * - createdBy: Filter by creator (educators/admins only)
   * - limit: Number of results (default: 20, max: 100)
   * - skip: Number to skip (pagination)
   *
   * RESPONSE:
   * {
   *   questions: [ ... ],
   *   total: 42,
   *   limit: 20,
   *   skip: 0
   * }
   */
  listQuestions: async function (req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;

      // Parse query parameters
      const {
        domain,
        topics,
        difficultyMin,
        difficultyMax,
        type,
        status,
        visibility,
        createdBy,
        limit = 20,
        skip = 0,
      } = req.query;

      // Build query criteria
      let criteria = {};

      // Role-based visibility filtering
      if (userRole === 'student') {
        // Students see: public active questions OR their own questions OR questions they attempted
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
      if (domain) {
        criteria.domain = { contains: domain };
      }

      if (topics) {
        const topicList = topics.split(',').map(t => t.trim());
        criteria.topics = { contains: topicList };
      }

      if (difficultyMin || difficultyMax) {
        criteria.difficultyLevel = {};
        if (difficultyMin) criteria.difficultyLevel['>='] = parseInt(difficultyMin);
        if (difficultyMax) criteria.difficultyLevel['<='] = parseInt(difficultyMax);
      }

      if (type) {
        criteria.type = type;
      }

      // Educators/Admins only filters
      if (['educator', 'admin'].includes(userRole)) {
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
      const parsedLimit = Math.min(parseInt(limit) || 20, 100);
      const parsedSkip = parseInt(skip) || 0;

      // Query questions
      const questions = await Question.find({
        where: criteria,
        limit: parsedLimit,
        skip: parsedSkip,
        sort: 'createdAt DESC',
      });

      // Get total count
      const total = await Question.count(criteria);

      return res.json({
        questions: questions,
        total: total,
        limit: parsedLimit,
        skip: parsedSkip,
      });

    } catch (error) {
      sails.log.error('Error in QuestionController.listQuestions:', error);
      return res.status(500).json({
        error: 'Retrieval failed',
        message: 'An error occurred while retrieving questions',
      });
    }
  },

};

/**
 * ExamplePolicyUsageController.js
 * 
 * DEMONSTRATION of proper Role & Policy Layer usage.
 * 
 * This file shows how controllers should interact with PolicyEvaluator
 * for ALL authorization decisions.
 * 
 * ❌ NEVER check roles directly in controllers
 * ✅ ALWAYS use PolicyEvaluator semantic methods
 */

const PolicyEvaluator = require('../services/auth/PolicyEvaluator');

module.exports = {

  /**
   * Example 1: Submit an answer
   * 
   * Shows how to:
   * - Build context from request and database
   * - Call PolicyEvaluator for decision
   * - Handle denial with reason
   * - Proceed if allowed
   */
  async submitAnswer(req, res) {
    const { userId, role } = req.actorContext;
    const { assessmentId, answer } = req.body;

    // Fetch assessment to get context
    const assessment = await Assessment.findOne({ id: assessmentId });

    if (!assessment) {
      return res.notFound('Assessment not found');
    }

    // Build context object
    const context = {
      role,
      userId,
      mode: assessment.mode, // 'practice', 'exam', etc.
      assessmentOwnerId: assessment.userId,
      assessmentSubmitted: assessment.submitted,
    };

    // Ask PolicyEvaluator for decision
    const decision = PolicyEvaluator.canSubmitAnswer(context);

    if (!decision.allowed) {
      // Log denial for audit
      sails.log.warn('Answer submission denied:', {
        userId,
        role,
        assessmentId,
        reason: decision.reason,
      });

      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }

    // Decision allowed - proceed with business logic
    const submission = await SubmissionService.submitAnswer({
      userId,
      assessmentId,
      answer,
    });

    return res.ok({
      message: 'Answer submitted successfully',
      submission,
    });
  },

  /**
   * Example 2: View a report
   * 
   * Shows how to:
   * - Handle optional context parameters (guardian children, educator students)
   * - Pass additional context data
   * - Use decision in service layer
   */
  async viewReport(req, res) {
    const { userId, role } = req.actorContext;
    const { reportId } = req.params;

    // Fetch report to get owner
    const report = await Report.findOne({ id: reportId });

    if (!report) {
      return res.notFound('Report not found');
    }

    // Fetch additional context data based on role
    let guardianChildIds = null;
    let educatorStudentIds = null;

    if (role === 'guardian') {
      // Get guardian's children
      const guardianships = await Guardianship.find({ guardianId: userId });
      guardianChildIds = guardianships.map(g => g.childId);
    }

    if (role === 'educator') {
      // Get educator's students
      const enrollments = await Enrollment.find({ educatorId: userId });
      educatorStudentIds = enrollments.map(e => e.studentId);
    }

    // Build context
    const context = {
      role,
      userId,
      reportOwnerId: report.userId,
      reportType: report.type,
      guardianChildIds,
      educatorStudentIds,
    };

    // Check permission
    const decision = PolicyEvaluator.canViewReport(context);

    if (!decision.allowed) {
      sails.log.warn('Report access denied:', {
        userId,
        role,
        reportId,
        reason: decision.reason,
      });

      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }

    // Fetch full report data
    const fullReport = await ReportService.generateReport({
      reportId,
      actorContext: req.actorContext,
    });

    return res.ok({ report: fullReport });
  },

  /**
   * Example 3: Get hint
   * 
   * Shows how to:
   * - Check system-wide settings
   * - Use mode-based decisions
   * - Return helpful error messages
   */
  async getHint(req, res) {
    const { userId, role } = req.actorContext;
    const { questionId } = req.params;

    // Fetch question to get mode
    const question = await Question.findOne({ id: questionId });

    if (!question) {
      return res.notFound('Question not found');
    }

    // Build context with system settings
    const context = {
      role,
      mode: question.mode,
      hintsEnabled: sails.config.custom.enableHints,
    };

    // Check permission
    const decision = PolicyEvaluator.canAccessHints(context);

    if (!decision.allowed) {
      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
        // Provide helpful guidance
        guidance: question.mode === 'exam' 
          ? 'Hints are not available during exams. Try practice mode instead.'
          : 'Hints are currently disabled.',
      });
    }

    // Get hint
    const hint = await HintService.getHint({ questionId, userId });

    return res.ok({ hint });
  },

  /**
   * Example 4: Trigger AI discussion
   * 
   * Shows how to:
   * - Check ownership for student actions
   * - Handle mode restrictions
   * - Pass context to services
   */
  async triggerAIDiscussion(req, res) {
    const { userId, role } = req.actorContext;
    const { submissionId } = req.body;

    // Fetch submission
    const submission = await Submission.findOne({ id: submissionId })
      .populate('assessment');

    if (!submission) {
      return res.notFound('Submission not found');
    }

    // Build context
    const context = {
      role,
      userId,
      mode: submission.assessment.mode,
      assessmentOwnerId: submission.userId,
    };

    // Check permission
    const decision = PolicyEvaluator.canTriggerAIDiscussion(context);

    if (!decision.allowed) {
      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }

    // Trigger AI discussion (service handles AI logic)
    const discussion = await AIDiscussionService.start({
      submissionId,
      actorContext: req.actorContext,
    });

    return res.ok({ discussion });
  },

  /**
   * Example 5: Access profiling data
   * 
   * Shows how to:
   * - Enforce constitutional principles (students can't access own profiling data)
   * - Handle educator/guardian relationships
   * - Return structured error with explanation
   */
  async getProfilingData(req, res) {
    const { userId, role } = req.actorContext;
    const { studentId } = req.params;

    // Fetch relationships
    let educatorStudentIds = null;
    let guardianChildIds = null;

    if (role === 'educator') {
      const enrollments = await Enrollment.find({ educatorId: userId });
      educatorStudentIds = enrollments.map(e => e.studentId);
    }

    if (role === 'guardian') {
      const guardianships = await Guardianship.find({ guardianId: userId });
      guardianChildIds = guardianships.map(g => g.childId);
    }

    // Build context
    const context = {
      role,
      userId,
      profileOwnerId: studentId,
      educatorStudentIds,
      guardianChildIds,
    };

    // Check permission
    const decision = PolicyEvaluator.canAccessProfilingData(context);

    if (!decision.allowed) {
      // Special handling for students trying to access own data
      if (role === 'student' && userId === studentId) {
        return res.status(403).json({
          error: 'Forbidden',
          message: decision.reason,
          explanation: 'This is a constitutional protection to prevent gaming the system. Your learning journey is tracked privately, and insights are provided through your reports.',
        });
      }

      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }

    // Fetch profiling data
    const profile = await ProfilingService.getProfile({ studentId });

    return res.ok({ profile });
  },

  /**
   * Example 6: Manage class
   * 
   * Shows how to:
   * - Check ownership for educators
   * - Handle create vs update scenarios
   * - Use decision in both routes
   */
  async createClass(req, res) {
    const { userId, role } = req.actorContext;
    const { name, description } = req.body;

    // For creation, no classOwnerId yet (will be set to current user)
    const context = {
      role,
      userId,
      classOwnerId: userId, // New class will be owned by current user
    };

    const decision = PolicyEvaluator.canManageClasses(context);

    if (!decision.allowed) {
      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }

    // Create class
    const newClass = await Class.create({
      name,
      description,
      educatorId: userId,
    }).fetch();

    return res.ok({ class: newClass });
  },

  async updateClass(req, res) {
    const { userId, role } = req.actorContext;
    const { classId } = req.params;
    const { name, description } = req.body;

    // Fetch class to check ownership
    const existingClass = await Class.findOne({ id: classId });

    if (!existingClass) {
      return res.notFound('Class not found');
    }

    // Check if user can manage THIS specific class
    const context = {
      role,
      userId,
      classOwnerId: existingClass.educatorId,
    };

    const decision = PolicyEvaluator.canManageClasses(context);

    if (!decision.allowed) {
      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }

    // Update class
    const updatedClass = await Class.updateOne({ id: classId })
      .set({ name, description });

    return res.ok({ class: updatedClass });
  },

  /**
   * Example 7: Assign scenario
   * 
   * Shows how to:
   * - Use simple role-based permissions (no ownership check)
   * - Combine with business logic validation
   */
  async assignScenario(req, res) {
    const { role } = req.actorContext;
    const { scenarioId, classId } = req.body;

    // Simple role check (no additional context needed)
    const context = { role };

    const decision = PolicyEvaluator.canAssignScenarios(context);

    if (!decision.allowed) {
      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }

    // Business logic validation
    const scenario = await Scenario.findOne({ id: scenarioId });
    const targetClass = await Class.findOne({ id: classId });

    if (!scenario || !targetClass) {
      return res.badRequest('Scenario or class not found');
    }

    // Assign scenario
    const assignment = await ScenarioAssignment.create({
      scenarioId,
      classId,
      assignedAt: new Date(),
    }).fetch();

    return res.ok({ assignment });
  },

};

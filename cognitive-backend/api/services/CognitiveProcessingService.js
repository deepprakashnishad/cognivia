/**
 * CognitiveProcessingService.js
 *
 * Background orchestrator for the cognitive processing pipeline.
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  INVOCATION: fire-and-forget from submitAnswer after AnswerSnapshot     │
 * │  is persisted. Never awaited by the caller.                            │
 * │                                                                         │
 * │  PIPELINE (all async, all errors suppressed to sails.log.error):       │
 * │                                                                         │
 * │  1. ThinkingProfileAnalysisService.analyzeThinkingProfile()            │
 * │     └─ Creates immutable ThinkingProfileSnapshot (Layer A)             │
 * │                                                                         │
 * │  2. AdaptiveSkillUpdateService.update()                                │
 * │     ├─ GlobalCognitiveProfile   (domain-independent, rate 0.15)        │
 * │     ├─ StudentTopicSkill        (cognitiveDifficultyScore only, 0.20)  │
 * │     └─ DomainCognitiveOverlay   (domain-scoped, rate 0.18)             │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * SEPARATION GUARANTEE:
 * This service does NOT touch ResponseEvaluationService. Correctness-based
 * evaluation (ResponseEvaluation + StudentTopicSkill.updateFromEvidence) runs
 * independently via its own fire-and-forget call in submitAnswer.
 *
 * @description :: Background orchestrator for cognitive profiling pipeline
 */

'use strict';

module.exports = {

  /**
   * Enqueue cognitive processing for an answer snapshot.
   *
   * Non-blocking. All errors are caught and logged.
   * The caller MUST NOT await this method.
   *
   * @param {string} answerSnapshotId - ID of the persisted AnswerSnapshot
   */
  enqueue: function(answerSnapshotId) {
    this._process(answerSnapshotId).catch(err => {
      sails.log.error(
        `[CognitiveProcessingService] Pipeline failed for answerSnapshotId=${answerSnapshotId}:`,
        err
      );
    });
  },

  // ========================================================================
  // PRIVATE
  // ========================================================================

  /**
   * Run the full cognitive pipeline for one answer snapshot.
   *
   * @param {string} answerSnapshotId
   * @private
   */
  _process: async function(answerSnapshotId) {

    // ── Step 1: Thinking profile analysis ─────────────────────────────────
    // Creates and persists an immutable ThinkingProfileSnapshot (Layer A).
    // This is the only place ThinkingProfileAnalysisService is called from
    // the cognitive pipeline; the snapshot is never mutated after this point.
    const snapshot = await ThinkingProfileAnalysisService.analyzeThinkingProfile({
      answerSnapshotId,
    });

    const student = await Student.findOne({ userId: snapshot.userId });

    // ── Step 2: Resolve domain ─────────────────────────────────────────────
    const question = await Question.findOne({ id: snapshot.problemId });
    if (!question) {
      sails.log.warn(
        `[CognitiveProcessingService] Question not found for problemId=${snapshot.problemId}` +
        ` (snapshotId=${snapshot.id}); skipping adaptive update`
      );
      return;
    }

    const domainId = question.topicId;
    if (!domainId) {
      sails.log.warn(
        `[CognitiveProcessingService] Question ${question.id} has no topicId` +
        ` (snapshotId=${snapshot.id}); skipping adaptive update`
      );
      return;
    }

    // ── Step 3: Validate difficulty score ──────────────────────────────────
    // snapshot.questionDifficultyLevel is written by ThinkingProfileAnalysisService
    // from question.difficultyLevel (1–grading.getMaxScore()).
    const difficultyScore = snapshot.questionDifficultyLevel;
    if (typeof difficultyScore !== 'number' || difficultyScore < 1) {
      sails.log.warn(
        `[CognitiveProcessingService] Invalid questionDifficultyLevel=${difficultyScore}` +
        ` on snapshot ${snapshot.id}; skipping adaptive update`
      );
      return;
    }

    const studentId = snapshot.userId;

    // ── Step 4: Resolve Layer B records (findOrCreate) ─────────────────────
    // StudentTopicSkill is correctness-layer — may not exist yet for new students.
    // GlobalCognitiveProfile and DomainCognitiveOverlay are always findOrCreated.
    const [studentTopicSkill, globalCognitiveProfile, domainOverlay] = await Promise.all([
      StudentTopicSkill.findOne({ studentId, topicId: domainId }),
      GlobalCognitiveProfile.findOrCreateForStudent(studentId),
      DomainCognitiveOverlay.findOrCreateForStudentDomain(studentId, domainId),
    ]);

    // ── Step 5: Convergence-based adaptive update ──────────────────────────
    // Ensure StudentTopicSkill exists — create with baseline defaults if first
    // encounter with this domain.
    // CRITICAL: Both difficulty fields MUST be initialized to grade baseline.
    // They start at the same point, then diverge based on their update mechanisms:
    //   - cognitiveDifficultyScore: updated by AdaptiveSkillUpdateService (cognitive)
    //   - currentDifficultyLevel: updated by updateFromEvidence (correctness)
    let resolvedTopicSkill = studentTopicSkill;
    if (!resolvedTopicSkill) {
      try {
        const Grading = require('../utils/grading');
        const baselineSkill = Grading.getDifficultyScore(student.grade);
        resolvedTopicSkill = await StudentTopicSkill.create({
          studentId,
          topicId: domainId,
          cognitiveDifficultyScore: baselineSkill,  // Cognitive: HOW student thinks
          currentDifficultyLevel: baselineSkill,    // Correctness: HOW student performs
          lastUpdatedAt: new Date(),
        }).fetch();
        sails.log.info(
          `[CognitiveProcessingService] Created StudentTopicSkill for student=${studentId}` +
          ` / topic=${domainId} (first encounter)`
        );
      } catch (createErr) {
        // Race condition: another process created it between findOne and create.
        // Re-fetch and continue — never abort the pipeline over this.
        resolvedTopicSkill = await StudentTopicSkill.findOne({ studentId, topicId: domainId });
        if (!resolvedTopicSkill) {
          sails.log.error(
            `[CognitiveProcessingService] Failed to create or find StudentTopicSkill` +
            ` for student=${studentId} / topic=${domainId}:`,
            createErr
          );
        }
      }
    }

    if (resolvedTopicSkill) {
      // Full update: global + domain skill (cognitiveDifficultyScore only) + overlay
      await AdaptiveSkillUpdateService.update({
        snapshot,
        studentTopicSkill: resolvedTopicSkill,
        globalCognitiveProfile,
        domainOverlay,
        difficultyScore,
      });
    } else {
      // StudentTopicSkill unavailable even after create attempt — run partial update
      sails.log.warn(
        `[CognitiveProcessingService] Running partial update (global + overlay only)` +
        ` for student=${studentId} / topic=${domainId}`
      );
      await Promise.all([
        AdaptiveSkillUpdateService.updateGlobalCognitive(globalCognitiveProfile, snapshot, difficultyScore),
        AdaptiveSkillUpdateService.updateDomainOverlay(domainOverlay, snapshot, difficultyScore),
      ]);
    }
  },

};

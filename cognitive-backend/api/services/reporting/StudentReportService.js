/**
 * StudentReportService.js
 *
 * Read-only reporting layer for student skill assessment data.
 *
 * ARCHITECTURE PRINCIPLES:
 * - NEVER mutates state
 * - NEVER recomputes difficulty scores
 * - NEVER manually computes grade/proficiency metadata
 * - ALWAYS derives academic metadata using GradingUtil.getGradeAndProficiency()
 * - Pure read operations only
 *
 * PURPOSE:
 * - Aggregate student performance data
 * - Enrich difficulty scores with academic context
 * - Provide dashboard-ready reporting structures
 * - Support educator and student views
 *
 * @description :: Read-only reporting service for student skill data
 */

'use strict';

const GradingUtil = require('../../utils/grading');

module.exports = {

  /**
   * Get enriched skill report for a single StudentTopicSkill.
   *
   * Fetches the StudentTopicSkill record and enriches it with
   * academic metadata derived from the difficulty score.
   *
   * @param {string} studentTopicSkillId - StudentTopicSkill record ID
   * @returns {Promise<Object>} Enriched skill report
   * @throws {Error} If record not found
   */
  getStudentTopicSkillReport: async function(studentTopicSkillId) {
    if (!studentTopicSkillId) {
      throw new Error('studentTopicSkillId is required');
    }

    const skill = await StudentTopicSkill.findOne({ id: studentTopicSkillId });

    if (!skill) {
      throw new Error(`StudentTopicSkill not found: ${studentTopicSkillId}`);
    }

    // Derive academic metadata from difficulty score (never stored)
    const academicMeta = GradingUtil.getGradeAndProficiency(
      skill.currentDifficultyLevel
    );

    // Extract evidence window data
    const evidence = skill.evidenceWindow || {};
    const streak = skill.streakData || {};

    return {
      skillId: skill.id,
      studentId: skill.studentId,
      topicId: skill.topicId,
      difficulty: {
        score: skill.currentDifficultyLevel,
        gradeCode: academicMeta.gradeCode,
        stage: academicMeta.stage,
        proficiencyLabel: academicMeta.proficiencyLabel,
        ageRange: academicMeta.ageRange,
      },
      mastery: {
        percentage: skill.masteryPercentage || 0,
        readiness: skill.progressionReadiness || 'not-ready',
        skillLevel: skill.skillLevel || 'emerging',
        trend: evidence.trendDirection || null,
      },
      confidence: {
        score: skill.confidenceScore || 0,
        band: skill.confidenceBand || 'low',
      },
      recommendation: {
        nextDifficulty: skill.recommendedDifficulty || null,
        nextDifficultyMeta: skill.recommendedDifficulty
          ? GradingUtil.getGradeAndProficiency(skill.recommendedDifficulty)
          : null,
      },
      streak: {
        current: streak.currentStreak || 0,
        longest: streak.longestStreak || 0,
        lastStreakDate: streak.lastStreakDate || null,
      },
      evidence: {
        totalAttempts: evidence.totalAttempts || 0,
        correctCount: evidence.correctCount || 0,
        recentAttempts: evidence.recentAttempts || 0,
        recentCorrectCount: evidence.recentCorrectCount || 0,
        averageDifficulty: evidence.averageDifficulty || 0,
        difficultyRange: evidence.difficultyRange || { min: 0, max: 0 },
        lastAttemptDate: evidence.lastAttemptDate || null,
        windowStartDate: evidence.windowStartDate || null,
      },
      lastAssessmentAt: skill.lastAssessmentAt || null,
      lastUpdatedAt: skill.lastUpdatedAt || null,
    };
  },

  /**
   * Get aggregated topic report for a student.
   *
   * Fetches all skills for a student-topic pair and provides
   * aggregated statistics and individual skill reports.
   *
   * @param {string} studentId - Student ID
   * @param {string} topicId - Topic ID
   * @returns {Promise<Object>} Aggregated topic report
   * @throws {Error} If required params missing
   */
  getStudentTopicReport: async function(studentId, topicId) {
    if (!studentId || !topicId) {
      throw new Error('studentId and topicId are required');
    }

    const skills = await StudentTopicSkill.find({
      studentId,
      topicId,
    });

    if (skills.length === 0) {
      return {
        studentId,
        topicId,
        summary: {
          totalSkills: 0,
          readySkills: 0,
          approachingSkills: 0,
          notReadySkills: 0,
          averageMastery: 0,
          averageConfidence: 0,
          difficultySpread: { min: 0, max: 0 },
        },
        skills: [],
      };
    }

    // Aggregate statistics
    let readyCount = 0;
    let approachingCount = 0;
    let notReadyCount = 0;
    let totalMastery = 0;
    let totalConfidence = 0;
    let minDifficulty = Infinity;
    let maxDifficulty = -Infinity;

    for (const skill of skills) {
      // Count readiness states
      switch (skill.progressionReadiness) {
        case 'ready':
          readyCount++;
          break;
        case 'approaching':
          approachingCount++;
          break;
        default:
          notReadyCount++;
      }

      // Sum for averages
      totalMastery += skill.masteryPercentage || 0;
      totalConfidence += skill.confidenceScore || 0;

      // Track difficulty range
      const difficulty = skill.currentDifficultyLevel || 0;
      minDifficulty = Math.min(minDifficulty, difficulty);
      maxDifficulty = Math.max(maxDifficulty, difficulty);
    }

    const totalSkills = skills.length;
    const averageMastery = Math.round(totalMastery / totalSkills);
    const averageConfidence = Math.round(totalConfidence / totalSkills);

    // Enrich each skill with full report
    const enrichedSkills = await Promise.all(
      skills.map(skill => this.getStudentTopicSkillReport(skill.id))
    );

    return {
      studentId,
      topicId,
      summary: {
        totalSkills,
        readySkills: readyCount,
        approachingSkills: approachingCount,
        notReadySkills: notReadyCount,
        averageMastery,
        averageConfidence,
        difficultySpread: {
          min: minDifficulty === Infinity ? 0 : minDifficulty,
          max: maxDifficulty === -Infinity ? 0 : maxDifficulty,
        },
      },
      skills: enrichedSkills,
    };
  },

  /**
   * Get overall student report across all topics.
   *
   * Provides dashboard-ready comprehensive view of student progress
   * aggregated across all topics they've attempted.
   *
   * @param {string} studentId - Student ID
   * @returns {Promise<Object>} Overall student report
   * @throws {Error} If studentId missing
   */
  getStudentOverallReport: async function(studentId) {
    if (!studentId) {
      throw new Error('studentId is required');
    }

    const allSkills = await StudentTopicSkill.find({ studentId });

    if (allSkills.length === 0) {
      return {
        studentId,
        summary: {
          totalTopics: 0,
          totalSkills: 0,
          overallAverageMastery: 0,
          overallAverageConfidence: 0,
          overallReadinessPercentage: 0,
          readySkills: 0,
          approachingSkills: 0,
          notReadySkills: 0,
        },
        topics: [],
      };
    }

    // Group skills by topic
    const skillsByTopic = {};
    for (const skill of allSkills) {
      if (!skillsByTopic[skill.topicId]) {
        skillsByTopic[skill.topicId] = [];
      }
      skillsByTopic[skill.topicId].push(skill);
    }

    const topicIds = Object.keys(skillsByTopic);

    // Generate report for each topic
    const topicReports = await Promise.all(
      topicIds.map(topicId => this.getStudentTopicReport(studentId, topicId))
    );

    // Compute overall aggregates
    let totalMastery = 0;
    let totalConfidence = 0;
    let totalReadySkills = 0;
    let totalApproachingSkills = 0;
    let totalNotReadySkills = 0;

    for (const topicReport of topicReports) {
      totalMastery += topicReport.summary.averageMastery;
      totalConfidence += topicReport.summary.averageConfidence;
      totalReadySkills += topicReport.summary.readySkills;
      totalApproachingSkills += topicReport.summary.approachingSkills;
      totalNotReadySkills += topicReport.summary.notReadySkills;
    }

    const totalTopics = topicReports.length;
    const totalSkills = allSkills.length;
    const overallAverageMastery = totalTopics > 0
      ? Math.round(totalMastery / totalTopics)
      : 0;
    const overallAverageConfidence = totalTopics > 0
      ? Math.round(totalConfidence / totalTopics)
      : 0;
    const overallReadinessPercentage = totalSkills > 0
      ? Math.round((totalReadySkills / totalSkills) * 100)
      : 0;

    return {
      studentId,
      summary: {
        totalTopics,
        totalSkills,
        overallAverageMastery,
        overallAverageConfidence,
        overallReadinessPercentage,
        readySkills: totalReadySkills,
        approachingSkills: totalApproachingSkills,
        notReadySkills: totalNotReadySkills,
      },
      topics: topicReports,
    };
  },

};

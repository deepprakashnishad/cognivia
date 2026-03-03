/**
 * StudentTopicSkill.js
 *
 * Bridge model tracking skill mastery evolution per topic.
 * 
 * CONSTITUTIONAL PRINCIPLE:
 * This tracks COMPETENCE (skill mastery), NOT thinking style/profile.
 * 
 * KEY CONCEPTS:
 * - Many-to-many relationship between Student and Topic
 * - Tracks how well a student performs in a specific topic area
 * - Driven by response evaluation and correctness patterns
 * - Updated based on assessment results, not cognitive profiling
 * - Skill level evolves over time with evidence
 * 
 * DISTINCTION FROM COGNITIVE PROFILING:
 * - StudentTopicSkill = "How well can student solve problems in this topic?"
 * - CognitiveProfile = "How does student think/reason?" (separate model)
 * 
 * PURPOSE:
 * - Track mastery progression per topic
 * - Support adaptive difficulty selection
 * - Enable targeted practice recommendations
 * - Provide evidence-based skill reports to educators
 * - Support prerequisite checking
 * 
 * @description :: Skill mastery tracking (Student ↔ Topic many-to-many)
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'student_topic_skills',

  attributes: {

    //  ╔═╗╦═╗╦╔╦╗╦╔╦╗╦╦  ╦╔═╗╔═╗
    //  ╠═╝╠╦╝║║║║║ ║ ║╚╗╔╝║╣ ╚═╗
    //  ╩  ╩╚═╩╩ ╩╩ ╩ ╩ ╚╝ ╚═╝╚═╝
    // Note: id is defined globally in config/models.js for MongoDB

    /**
     * Student reference
     */
    studentId: {
      type: 'string',
      required: true,
      columnName: 'student_id',
    },

    /**
     * Topic reference
     */
    topicId: {
      type: 'string',
      required: true,
      columnName: 'topic_id',
    },

    /**
     * Current skill level in this topic
     * 
     * Progression:
     * - emerging: Just starting, foundational understanding
     * - developing: Building competence, inconsistent success
     * - proficient: Consistent success at grade level
     * - advanced: Exceeding expectations, ready for harder challenges
     * 
     * This is based on correctness patterns, not thinking style.
     */
    skillLevel: {
      type: 'string',
      isIn: ['emerging', 'developing', 'proficient', 'advanced'],
      defaultsTo: 'emerging',
    },

    /**
     * Confidence score (0-100)
     * 
     * Represents statistical confidence in the skill level assessment.
     * - Low confidence: Few data points, early assessment
     * - Medium confidence: Some evidence, provisional assessment
     * - High confidence: Strong evidence base, stable assessment
     * 
     * Formula considers:
     * - Number of attempts
     * - Consistency of results
     * - Recency of evidence
     */
    confidenceScore: {
      type: 'number',
      min: 0,
      max: 100,
      defaultsTo: 0,
      allowNull: true,
    },

    /**
     * Confidence band (derived from confidenceScore)
     * - low: 0-40
     * - medium: 41-70
     * - high: 71-100
     */
    confidenceBand: {
      type: 'string',
      isIn: ['low', 'medium', 'high'],
      defaultsTo: 'low',
    },

    /**
     * Evidence window reference (JSON)
     * 
     * Rolling snapshot of recent performance.
     * NOT full assessment history (that's in separate tables).
     * 
     * Structure:
     * {
     *   totalAttempts: 15,
     *   recentAttempts: 5,
     *   correctCount: 12,
     *   recentCorrectCount: 4,
     *   averageDifficulty: 35,
     *   difficultyRange: { min: 20, max: 50 },
     *   lastAttemptDate: '2026-01-20',
     *   windowStartDate: '2025-12-01',
     *   trendDirection: 'improving' | 'stable' | 'declining'
     * }
     */
    evidenceWindow: {
      type: 'json',
      defaultsTo: {
        totalAttempts: 0,
        recentAttempts: 0,
        correctCount: 0,
        recentCorrectCount: 0,
        averageDifficulty: 0,
        difficultyRange: { min: 0, max: 0 },
        lastAttemptDate: null,
        windowStartDate: null,
        trendDirection: null,
      },
    },

    /**
     * Mastery percentage (0-100)
     * 
     * Calculated from evidence window:
     * - Weighted by difficulty of questions
     * - Considers recency (recent results weighted higher)
     * - Considers consistency
     * 
     * Example:
     * - 0-25%: emerging
     * - 26-60%: developing
     * - 61-85%: proficient
     * - 86-100%: advanced
     */
    masteryPercentage: {
      type: 'number',
      min: 0,
      max: 100,
      defaultsTo: 0,
    },

    /**
     * Current difficulty level (1-60)
     * 
     * The actual difficulty level the student is currently working at.
     * This is the PRIMARY field responsible for growth tracking.
     * 
     * Progression Logic:
     * - Starts based on grade level and initial assessment
     * - Increases when student demonstrates mastery at current level
     * - Decreases if student struggles consistently
     * - Adapts dynamically based on performance patterns
     * 
     * Growth happens by gradually increasing this value as student
     * shows consistent success and readiness for harder challenges.
     */
    currentDifficultyLevel: {
      type: 'number',
      min: 1,
      max: 60,
      defaultsTo: 1,
    },

    /**
     * Recommended difficulty level (1-60)
     * 
     * System-calculated suggestion for next difficulty adjustment.
     * Based on skill level and recent performance:
     * - emerging: Start at lower difficulties
     * - developing: Gradually increase difficulty
     * - proficient: Grade-appropriate challenges
     * - advanced: Above grade-level challenges
     * 
     * This feeds into currentDifficultyLevel updates but doesn't
     * directly control it - allows for manual overrides if needed.
     */
    recommendedDifficulty: {
      type: 'number',
      min: 1,
      max: 60,
      allowNull: true,
    },

    /**
     * Cognitive difficulty score (float, 1 – grading.getMaxScore())
     *
     * Unified cognitive difficulty score on the full grade × proficiency
     * continuum defined by grading.js:
     *   1.0  = GRADE_1 / Novice
     *   105.0 = SENIOR_PROFESSIONAL / Expert  (getMaxScore(), never hardcoded)
     *
     * Updated EXCLUSIVELY by AdaptiveSkillUpdateService via convergence math,
     * driven by ThinkingProfileSnapshot.signalSet maturity signals.
     * Learning rate: 0.20 (domain skill layer).
     *
     * STRICT SEPARATION GUARANTEE:
     * ┌─────────────────────────────────────────────────────────────────┐
     * │  cognitiveDifficultyScore   tracks HOW the student thinks.      │
     * │  currentDifficultyLevel     tracks HOW CORRECT the student is.  │
     * │                                                                 │
     * │  AdaptiveSkillUpdateService MUST NOT touch:                     │
     * │    currentDifficultyLevel, masteryPercentage, skillLevel,       │
     * │    streakData, evidenceWindow, or any other correctness field.  │
     * │                                                                 │
     * │  StudentTopicSkill.updateFromEvidence MUST NOT touch:           │
     * │    cognitiveDifficultyScore.                                    │
     * └─────────────────────────────────────────────────────────────────┘
     *
     * Null until the student's first ThinkingProfileSnapshot is processed.
     */
    cognitiveDifficultyScore: {
      type: 'number',
      allowNull: true,
      columnName: 'cognitive_difficulty_score',
    },

    /**
     * Readiness for next skill level
     * 
     * Indicates if student is ready to progress:
     * - not-ready: Needs more practice at current level
     * - approaching: Close to next level
     * - ready: Consistent performance, ready to advance
     */
    progressionReadiness: {
      type: 'string',
      isIn: ['not-ready', 'approaching', 'ready'],
      defaultsTo: 'not-ready',
    },

    /**
     * Practice recommendations (JSON array)
     * 
     * Specific guidance for improvement:
     * - Areas to focus on
     * - Difficulty adjustments
     * - Prerequisites to revisit
     * 
     * Example:
     * [
     *   "Practice problems at difficulty 25-30",
     *   "Focus on multi-step reasoning",
     *   "Revisit prerequisite topic: Basic Logic"
     * ]
     */
    practiceRecommendations: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Streak tracking (JSON)
     * 
     * Motivational metrics:
     * {
     *   currentStreak: 5,      // consecutive correct answers
     *   longestStreak: 12,
     *   lastStreakDate: '2026-01-25'
     * }
     */
    streakData: {
      type: 'json',
      defaultsTo: {
        currentStreak: 0,
        longestStreak: 0,
        lastStreakDate: null,
      },
    },

    /**
     * Historical progression (JSON array)
     * 
     * Track skill level changes over time:
     * [
     *   { level: 'emerging', date: '2025-10-01', confidence: 20 },
     *   { level: 'developing', date: '2025-11-15', confidence: 65 },
     *   { level: 'proficient', date: '2026-01-10', confidence: 82 }
     * ]
     * 
     * Limited to last 10 changes to keep size manageable.
     */
    progressionHistory: {
      type: 'json',
      columnType: 'array',
      defaultsTo: [],
    },

    /**
     * Last updated timestamp
     * 
     * When skill level was last recalculated.
     * Updated after each assessment submission.
     * Note: Set automatically in beforeCreate/beforeUpdate hooks
     */
    lastUpdatedAt: {
      type: 'ref',
      columnType: 'datetime',
      required: true,
    },

    /**
     * Last assessment date
     * 
     * When student last attempted a question in this topic.
     */
    lastAssessmentAt: {
      type: 'ref',
      columnType: 'datetime',
      },

    /**
     * First assessment date
     * 
     * When student first attempted this topic.
     */
    firstAssessmentAt: {
      type: 'ref',
      columnType: 'datetime',
      },

    /**
     * Total time spent on this topic (seconds)
     * 
     * Cumulative time across all assessments.
     */
    totalTimeSpent: {
      type: 'number',
      defaultsTo: 0,
    },

    /**
     * Metadata (JSON)
     * 
     * Flexible field for additional tracking data:
     * - Custom metrics
     * - Experiment flags
     * - A/B test variants
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
    },

    //  ╔═╗╔╦╗╔╗ ╔═╗╔╦╗╔═╗
    //  ║╣ ║║║╠╩╗║╣  ║║╚═╗
    //  ╚═╝╩ ╩╚═╝╚═╝═╩╝╚═╝
    // (none - explicit foreign keys only, no ORM associations to respect boundaries)

    //  ╔╦╗╦╔╦╗╔═╗╔═╗╔╦╗╔═╗╔╦╗╔═╗╔═╗
    //   ║ ║║║║║╣ ╚═╗ ║ ╠═╣║║║╠═╝╚═╗
    //   ╩ ╩╩ ╩╚═╝╚═╝ ╩ ╩ ╩╩ ╩╩  ╚═╝

    createdAt: {
      type: 'ref',
      columnType: 'datetime',
      autoCreatedAt: true,
    },

    updatedAt: {
      type: 'ref',
      columnType: 'datetime',
      autoUpdatedAt: true,
    },

  },

  //  ╦ ╦╔╗╔╦╔═╗ ╦ ╦╔═╗  ╦╔╗╔╔╦╗╔═╗═╗ ╦╔═╗╔═╗
  //  ║ ║║║║║║═╬╗║ ║║╣   ║║║║ ║║║╣ ╔╩╦╝║╣ ╚═╗
  //  ╚═╝╝╚╝╩╚═╝╚╚═╝╚═╝  ╩╝╚╝═╩╝╚═╝╩ ╚═╚═╝╚═╝

  // Compound unique index: one skill record per student-topic pair
  // This is defined in the database, not in Waterline syntax
  // In migration/schema: CREATE UNIQUE INDEX idx_student_topic ON student_topic_skills(student_id, topic_id)

  //  ╦  ╦╔═╗╔═╗╔═╗╦ ╦╔═╗╦  ╔═╗  ╦ ╦╔═╗╔═╗╦╔═╔═╗
  //  ║  ║╠╣ ║╣ ║  ╚╦╝║  ║  ║╣   ╠═╣║ ║║ ║╠╩╗╚═╗
  //  ╩═╝╩╚  ╚═╝╚═╝ ╩ ╚═╝╩═╝╚═╝  ╩ ╩╚═╝╚═╝╩ ╩╚═╝

  beforeCreate: async function(values, proceed) {
    // Set initial timestamps
    if (!values.lastUpdatedAt) {
      values.lastUpdatedAt = new Date();
    }

    if (!values.firstAssessmentAt) {
      values.firstAssessmentAt = new Date();
    }

    // Calculate confidence band from score
    if (values.confidenceScore !== undefined) {
      values.confidenceBand = StudentTopicSkill._calculateConfidenceBand(values.confidenceScore);
    }

    return proceed();
  },

  beforeUpdate: async function(valuesToSet, proceed) {
    // Update lastUpdatedAt
    valuesToSet.lastUpdatedAt = new Date();

    // Update confidence band if score changed
    if (valuesToSet.confidenceScore !== undefined) {
      valuesToSet.confidenceBand = StudentTopicSkill._calculateConfidenceBand(valuesToSet.confidenceScore);
    }

    return proceed();
  },

  //  ╔═╗╦ ╦╔═╗╔╦╗╔═╗╔╦╗  ╔╦╗╔═╗╔╦╗╦ ╦╔═╗╔╦╗╔═╗
  //  ╚═╗╚╦╝╚═╗ ║ ║╣ ║║║  ║║║║╣  ║ ╠═╣║ ║ ║║╚═╗
  //  ╚═╝ ╩ ╚═╝ ╩ ╚═╝╩ ╩  ╩ ╩╚═╝ ╩ ╩ ╩╚═╝═╩╝╚═╝

  /**
   * Calculate confidence band from confidence score
   * @private
   */
  _calculateConfidenceBand: function(score) {
    if (score <= 40) return 'low';
    if (score <= 70) return 'medium';
    return 'high';
  },

  /**
   * Update skill level based on evidence window
   * 
   * This is the core algorithm that determines skill progression.
   * Called after each assessment submission.
   * 
   * @param {string} studentTopicSkillId - ID of record to update
   * @param {Object} newEvidence - New assessment data
   * @returns {Promise<Object>} Updated record
   */
  updateFromEvidence: async function(studentTopicSkillId, newEvidence) {
    const record = await StudentTopicSkill.findOne({ id: studentTopicSkillId });
    if (!record) {
      throw new Error('StudentTopicSkill record not found');
    }

    // Update evidence window
    const updatedWindow = this._updateEvidenceWindow(record.evidenceWindow, newEvidence);

    // Calculate new mastery percentage
    const masteryPercentage = this._calculateMastery(updatedWindow);

    // Determine new skill level
    const newSkillLevel = this._determineSkillLevel(masteryPercentage, updatedWindow);

    // Calculate confidence score
    const confidenceScore = this._calculateConfidence(updatedWindow);

    // Determine progression readiness
    const progressionReadiness = this._determineProgressionReadiness(
      newSkillLevel,
      masteryPercentage,
      updatedWindow
    );

    // Calculate recommended difficulty
    const recommendedDifficulty = this._calculateRecommendedDifficulty(
      newSkillLevel,
      updatedWindow
    );

    // Update current difficulty level based on recommendation and performance
    const currentDifficultyLevel = this._updateCurrentDifficultyLevel(
      record.currentDifficultyLevel,
      recommendedDifficulty,
      updatedWindow,
      newEvidence.isCorrect
    );

    // Generate practice recommendations
    const practiceRecommendations = this._generatePracticeRecommendations(
      newSkillLevel,
      masteryPercentage,
      updatedWindow
    );

    // Update streak data
    const streakData = this._updateStreakData(record.streakData, newEvidence.isCorrect);

    // Update progression history if skill level changed
    let progressionHistory = record.progressionHistory || [];
    if (newSkillLevel !== record.skillLevel) {
      progressionHistory.push({
        level: newSkillLevel,
        date: new Date().toISOString(),
        confidence: confidenceScore,
        masteryPercentage,
      });

      // Keep only last 10 changes
      if (progressionHistory.length > 10) {
        progressionHistory = progressionHistory.slice(-10);
      }
    }

    // Update record
    const updated = await StudentTopicSkill.updateOne({ id: studentTopicSkillId }).set({
      evidenceWindow: updatedWindow,
      skillLevel: newSkillLevel,
      masteryPercentage,
      confidenceScore,
      progressionReadiness,
      currentDifficultyLevel,
      recommendedDifficulty,
      practiceRecommendations,
      streakData,
      progressionHistory,
      lastAssessmentAt: new Date(),
      totalTimeSpent: record.totalTimeSpent + (newEvidence.timeSpent || 0),
    });

    return updated;
  },

  /**
   * Update evidence window with new assessment data
   * @private
   */
  _updateEvidenceWindow: function(currentWindow, newEvidence) {
    const window = { ...currentWindow };

    window.totalAttempts = (window.totalAttempts || 0) + 1;
    window.recentAttempts = Math.min((window.recentAttempts || 0) + 1, 10); // Last 10 attempts

    if (newEvidence.isCorrect) {
      window.correctCount = (window.correctCount || 0) + 1;
      window.recentCorrectCount = Math.min((window.recentCorrectCount || 0) + 1, 10);
    }

    // Update difficulty tracking
    const difficulty = newEvidence.difficulty || 0;
    window.averageDifficulty = 
      ((window.averageDifficulty || 0) * (window.totalAttempts - 1) + difficulty) / window.totalAttempts;

    if (!window.difficultyRange) {
      window.difficultyRange = { min: difficulty, max: difficulty };
    } else {
      window.difficultyRange.min = Math.min(window.difficultyRange.min, difficulty);
      window.difficultyRange.max = Math.max(window.difficultyRange.max, difficulty);
    }

    window.lastAttemptDate = new Date().toISOString();

    if (!window.windowStartDate) {
      window.windowStartDate = new Date().toISOString();
    }

    // Determine trend (simplified - can be more sophisticated)
    if (window.recentAttempts >= 5) {
      const recentSuccessRate = window.recentCorrectCount / window.recentAttempts;
      const overallSuccessRate = window.correctCount / window.totalAttempts;

      if (recentSuccessRate > overallSuccessRate + 0.1) {
        window.trendDirection = 'improving';
      } else if (recentSuccessRate < overallSuccessRate - 0.1) {
        window.trendDirection = 'declining';
      } else {
        window.trendDirection = 'stable';
      }
    }

    return window;
  },

  /**
   * Calculate mastery percentage from evidence window
   * @private
   */
  _calculateMastery: function(window) {
    if (!window.totalAttempts) return 0;

    const successRate = window.correctCount / window.totalAttempts;
    const recentWeight = 0.6; // Recent performance weighted higher
    const overallWeight = 0.4;

    let mastery = 0;
    if (window.recentAttempts > 0) {
      const recentSuccessRate = window.recentCorrectCount / window.recentAttempts;
      mastery = (recentSuccessRate * recentWeight + successRate * overallWeight) * 100;
    } else {
      mastery = successRate * 100;
    }

    return Math.round(mastery);
  },

  /**
   * Determine skill level from mastery and evidence
   * @private
   */
  _determineSkillLevel: function(masteryPercentage, window) {
    // Require minimum attempts for higher levels
    const attempts = window.totalAttempts || 0;

    if (masteryPercentage >= 86 && attempts >= 8) return 'advanced';
    if (masteryPercentage >= 61 && attempts >= 5) return 'proficient';
    if (masteryPercentage >= 26 && attempts >= 3) return 'developing';
    return 'emerging';
  },

  /**
   * Calculate confidence score
   * @private
   */
  _calculateConfidence: function(window) {
    const attempts = window.totalAttempts || 0;

    // Base confidence on number of attempts
    let confidence = Math.min(attempts * 8, 80); // Max 80 from attempts alone

    // Bonus for consistency
    if (attempts >= 5) {
      const successRate = window.correctCount / window.totalAttempts;
      const variance = Math.abs(0.5 - successRate); // Distance from 50% (pure randomness)
      confidence += variance * 40; // Up to 20 bonus for consistent performance
    }

    return Math.min(Math.round(confidence), 100);
  },

  /**
   * Determine progression readiness
   * @private
   */
  _determineProgressionReadiness: function(skillLevel, masteryPercentage, window) {
    const attempts = window.recentAttempts || 0;

    if (skillLevel === 'advanced') return 'ready'; // Already at top

    // Check if approaching next level
    if (skillLevel === 'emerging' && masteryPercentage >= 20 && attempts >= 3) {
      return 'approaching';
    }
    if (skillLevel === 'developing' && masteryPercentage >= 55 && attempts >= 5) {
      return 'approaching';
    }
    if (skillLevel === 'proficient' && masteryPercentage >= 80 && attempts >= 8) {
      return 'ready';
    }

    // Check if ready to advance
    if (skillLevel === 'emerging' && masteryPercentage >= 26) return 'ready';
    if (skillLevel === 'developing' && masteryPercentage >= 61) return 'ready';
    if (skillLevel === 'proficient' && masteryPercentage >= 86) return 'ready';

    return 'not-ready';
  },

  /**
   * Calculate recommended difficulty
   * @private
   */
  _calculateRecommendedDifficulty: function(skillLevel, window) {
    const avgDiff = window.averageDifficulty || 1;
    const successRate = window.totalAttempts > 0 
      ? window.correctCount / window.totalAttempts 
      : 0.5;

    let recommended = avgDiff;

    // Adjust based on success rate
    if (successRate > 0.8) {
      recommended = Math.min(avgDiff + 5, 60); // Increase difficulty
    } else if (successRate < 0.4) {
      recommended = Math.max(avgDiff - 5, 1); // Decrease difficulty
    }

    return Math.round(recommended);
  },

  /**
   * Update current difficulty level based on performance
   * 
   * This is the GROWTH ENGINE - determines when to increase/decrease difficulty.
   * 
   * Growth Rules:
   * - Increase by 1-3 levels when success rate > 80% (confident mastery)
   * - Increase by 1 level when success rate > 70% (consistent success)
   * - Hold steady when success rate 40-70% (appropriate challenge)
   * - Decrease by 1 level when success rate < 40% (too difficult)
   * - Decrease by 2-3 levels when success rate < 25% (way too hard)
   * 
   * Additional Factors:
   * - Recent trend (improving = bias toward increase)
   * - Minimum attempts before changes (avoid premature adjustments)
   * - Never jump more than 5 levels at once (smooth progression)
   * 
   * @private
   */
  _updateCurrentDifficultyLevel: function(current, recommended, window, wasCorrect) {
    const attempts = window.recentAttempts || 0;
    
    // Need minimum data before adjusting
    if (attempts < 3) {
      return current;
    }

    const recentSuccessRate = attempts > 0 
      ? window.recentCorrectCount / window.recentAttempts 
      : 0.5;
    
    let adjustment = 0;

    // Strong performance - increase difficulty
    if (recentSuccessRate > 0.8 && window.trendDirection === 'improving') {
      adjustment = 3; // Accelerated growth
    } else if (recentSuccessRate > 0.8) {
      adjustment = 2; // Strong growth
    } else if (recentSuccessRate > 0.7) {
      adjustment = 1; // Steady growth
    }
    // Appropriate challenge - maintain
    else if (recentSuccessRate >= 0.4) {
      adjustment = 0; // Hold steady
    }
    // Struggling - decrease difficulty
    else if (recentSuccessRate < 0.25) {
      adjustment = -3; // Significant decrease
    } else if (recentSuccessRate < 0.4) {
      adjustment = -1; // Slight decrease
    }

    // Apply adjustment with bounds
    let newLevel = current + adjustment;
    
    // Cap maximum jump to 5 levels per update
    if (newLevel > current + 5) {
      newLevel = current + 5;
    } else if (newLevel < current - 5) {
      newLevel = current - 5;
    }

    // Ensure within valid range
    newLevel = Math.max(1, Math.min(60, newLevel));

    return Math.round(newLevel);
  },

  /**
   * Generate practice recommendations
   * @private
   */
  _generatePracticeRecommendations: function(skillLevel, masteryPercentage, window) {
    const recommendations = [];
    const successRate = window.totalAttempts > 0 
      ? window.correctCount / window.totalAttempts 
      : 0;

    if (successRate < 0.6) {
      recommendations.push(`Practice problems at difficulty ${Math.max(window.averageDifficulty - 5, 1)}-${window.averageDifficulty}`);
    }

    if (window.trendDirection === 'declining') {
      recommendations.push('Review fundamental concepts in this topic');
    }

    if (skillLevel === 'emerging') {
      recommendations.push('Focus on building foundational understanding');
    }

    if (skillLevel === 'advanced' && successRate > 0.85) {
      recommendations.push('Ready for more challenging problems');
    }

    return recommendations;
  },

  /**
   * Update streak data
   * @private
   */
  _updateStreakData: function(currentStreak, isCorrect) {
    const streak = { ...currentStreak };

    if (isCorrect) {
      streak.currentStreak = (streak.currentStreak || 0) + 1;
      streak.longestStreak = Math.max(streak.longestStreak || 0, streak.currentStreak);
      streak.lastStreakDate = new Date().toISOString();
    } else {
      streak.currentStreak = 0;
    }

    return streak;
  },

};

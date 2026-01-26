/**
 * ThinkingProfileAnalysisService.js
 *
 * Analyzes student's cognitive approach and creates evidence-based thinking profile.
 * 
 * KEY PRINCIPLES:
 * - Separate from knowledge/skill assessment (ResponseEvaluation)
 * - Evidence-based only (no forced ratings)
 * - Contextual evaluation (considers question vs student skill level)
 * - Uses standardized parameters from config
 * - Internal use only (not shown to students)
 * 
 * PURPOSE:
 * - Analyze HOW student thinks (not WHAT they know)
 * - Create ThinkingProfileSnapshot with cognitive parameters
 * - Compare with student's historical cognitive profile
 * - Provide personalized guidance for improvement
 * 
 * WEIGHTING:
 * - Traditional questions: 30% weight in overall assessment
 * - Thinking-profiling questions: 100% weight in overall assessment
 * 
 * @description :: Service for cognitive thinking profile analysis
 */

const thinkingProfileParams = require('../../config/thinking_profile_parameters');
const scenarioArchetypes = require('../../config/scenario_archetypes');
const grading = require('../utils/grading');

module.exports = {

  /**
   * Analyze student response and create thinking profile snapshot
   * 
   * @param {Object} params
   * @param {string} params.answerSnapshotId - Answer snapshot ID
   * @returns {Promise<Object>} Created ThinkingProfileSnapshot
   */
  analyzeThinkingProfile: async function(params) {
    const { answerSnapshotId } = params;

    try {
      // 1. Gather context
      const context = await this._gatherAnalysisContext(answerSnapshotId);
      
      // 2. Calculate contextual weightage
      const contextualData = await this._calculateContextualWeightage(context);
      
      // 3. Perform AI analysis
      const aiAnalysis = await this._performAIAnalysis(context, contextualData);
      
      // 4. Validate AI output
      const validatedAnalysis = this._validateAIAnalysis(aiAnalysis);
      
      // 5. Compare with student history
      const historicalComparison = await this._compareWithHistory(
        context.answerSnapshot.studentId,
        validatedAnalysis
      );
      
      // 6. Create thinking profile snapshot
      const snapshot = await this._createSnapshot({
        context,
        contextualData,
        analysis: validatedAnalysis,
        historicalComparison
      });
      
      return snapshot;
      
    } catch (error) {
      sails.log.error('ThinkingProfileAnalysisService.analyzeThinkingProfile error:', error);
      throw error;
    }
  },

  /**
   * Batch analyze multiple answer snapshots
   * 
   * @param {Array<string>} answerSnapshotIds - Array of answer snapshot IDs
   * @returns {Promise<Array<Object>>} Array of created ThinkingProfileSnapshots
   */
  analyzeBatch: async function(answerSnapshotIds) {
    const results = [];
    
    for (const answerSnapshotId of answerSnapshotIds) {
      try {
        const snapshot = await this.analyzeThinkingProfile({ answerSnapshotId });
        results.push({ success: true, answerSnapshotId, snapshot });
      } catch (error) {
        sails.log.error(`Failed to analyze ${answerSnapshotId}:`, error);
        results.push({ success: false, answerSnapshotId, error: error.message });
      }
    }
    
    return results;
  },

  // ========================================================================
  // PRIVATE METHODS
  // ========================================================================

  /**
   * Gather all context needed for analysis
   * 
   * @private
   */
  _gatherAnalysisContext: async function(answerSnapshotId) {
    // Fetch answer snapshot with full conversation
    const answerSnapshot = await AnswerSnapshot.findOne({ id: answerSnapshotId });
    if (!answerSnapshot) {
      throw new Error(`AnswerSnapshot not found: ${answerSnapshotId}`);
    }

    // Fetch question
    const question = await Question.findOne({ id: answerSnapshot.questionId });
    if (!question) {
      throw new Error(`Question not found: ${answerSnapshot.questionId}`);
    }

    // Fetch assessment (if exists)
    let assessment = null;
    if (answerSnapshot.assessmentId) {
      assessment = await Assessment.findOne({ id: answerSnapshot.assessmentId });
    }

    // Fetch student's topic skill level
    let studentTopicSkill = null;
    if (question.topicId) {
      studentTopicSkill = await StudentTopicSkill.findOne({
        studentId: answerSnapshot.studentId,
        topicId: question.topicId
      });
    }

    // Fetch student's cognitive profile
    const cognitiveProfile = await CognitiveProfile.findOne({
      userId: answerSnapshot.studentId
    });

    return {
      answerSnapshot,
      question,
      assessment,
      studentTopicSkill,
      cognitiveProfile
    };
  },

  /**
   * Calculate contextual weightage based on difficulty gap
   * 
   * @private
   */
  _calculateContextualWeightage: async function(context) {
    const { question, studentTopicSkill } = context;
    
    const questionDifficulty = question.difficultyLevel || 1;
    const studentSkillLevel = studentTopicSkill?.difficultyLevel || 1;
    
    // Calculate difficulty gap
    const difficultyGap = questionDifficulty - studentSkillLevel;
    
    // Get thresholds from config
    const config = sails.config.custom.thinkingProfile;
    const { belowLevelThreshold, aboveLevelThreshold, weightage } = config;
    
    // Determine contextual weightage
    let contextualWeightage;
    let contextDescription;
    
    if (difficultyGap < belowLevelThreshold) {
      contextualWeightage = weightage.belowLevel;
      contextDescription = 'Question is below student skill level';
    } else if (difficultyGap > aboveLevelThreshold) {
      contextualWeightage = weightage.aboveLevel;
      contextDescription = 'Question is above student skill level';
    } else {
      contextualWeightage = weightage.atLevel;
      contextDescription = 'Question is at student skill level';
    }
    
    // Get grade/proficiency for both
    const questionContext = grading.getGradeAndProficiency(questionDifficulty);
    const studentContext = grading.getGradeAndProficiency(studentSkillLevel);
    
    return {
      questionDifficultyLevel: questionDifficulty,
      studentTopicSkillLevel: studentSkillLevel,
      difficultyGap,
      contextualWeightage,
      contextDescription,
      questionContext: {
        grade: questionContext.grade,
        proficiency: questionContext.proficiency
      },
      studentContext: {
        grade: studentContext.grade,
        proficiency: studentContext.proficiency
      }
    };
  },

  /**
   * Perform AI analysis of thinking patterns
   * 
   * @private
   */
  _performAIAnalysis: async function(context, contextualData) {
    const { answerSnapshot, question, assessment } = context;
    
    // Determine assessment type
    const assessmentType = assessment?.assessmentType || 'traditional';
    const isThinkingProfiling = assessmentType === 'thinking-profiling' || assessmentType === 'hybrid';
    
    // Prepare variables for prompt template
    const promptVariables = this._buildPromptVariables({
      answerSnapshot,
      question,
      assessment,
      contextualData,
      isThinkingProfiling
    });
    
    // Build prompt using aiService
    const startTime = Date.now();
    const prompt = await aiService.buildPrompt('thinking_profile_analysis', promptVariables);
    
    // Call AI with rule: output JSON only
    const aiResponse = await aiService.callAI(prompt, {
      model: sails.config.custom.aiModel || 'gpt-4',
      temperature: 0.3, // Lower temperature for consistent analysis
      maxTokens: 3000,
      responseFormat: { type: 'json_object' } // Force JSON output
    });
    
    const processingTime = Date.now() - startTime;
    
    // Parse AI response
    let parsedResponse;
    try {
      parsedResponse = typeof aiResponse.content === 'string' 
        ? JSON.parse(aiResponse.content)
        : aiResponse.content;
    } catch (error) {
      sails.log.error('Failed to parse AI response:', error);
      throw new Error('AI returned invalid JSON response');
    }
    
    return {
      assessedParameters: parsedResponse.assessedParameters || {},
      overallThinkingQuality: parsedResponse.overallThinkingQuality || null,
      scenarioSpecificAssessment: parsedResponse.scenarioSpecificAssessment || null,
      aiMetadata: {
        processingTimeMs: processingTime,
        tokensUsed: aiResponse.usage?.total_tokens || 0,
        model: aiResponse.model || sails.config.custom.aiModel,
        temperature: 0.3
      }
    };
  },

  /**
   * Build prompt variables for thinking profile analysis template
   * 
   * @private
   */
  _buildPromptVariables: function(params) {
    const { answerSnapshot, question, assessment, contextualData, isThinkingProfiling } = params;
    
    // Get standard parameters
    const parametersText = thinkingProfileParams.getParameterPromptText();
    const scaleText = thinkingProfileParams.getScalePromptText();
    const reasonCodesText = thinkingProfileParams.getReasonCodesPromptText();
    
    // Build scenario-specific section for thinking-profiling questions
    let scenarioSection = '';
    if (isThinkingProfiling && question.scenarioArchetypeId) {
      const archetype = scenarioArchetypes[question.scenarioArchetypeId];
      if (archetype) {
        scenarioSection = `
## Scenario Archetype: ${archetype.name}

**Description:** ${archetype.description}

**Key Techniques Being Assessed:**
${archetype.techniques.map(t => `- ${t}`).join('\n')}

**Expected Patterns:**
${JSON.stringify(archetype.signalSchema, null, 2)}
`;
      }
    }
    
    // Format question options if available
    const questionOptions = question.options 
      ? `**Options:**\n${JSON.stringify(question.options, null, 2)}` 
      : '';
    
    // Format student response
    const studentResponse = answerSnapshot.answer 
      ? JSON.stringify(answerSnapshot.answer, null, 2) 
      : 'No answer provided';
    
    // Format conversation history
    const conversationHistory = answerSnapshot.clarificationInteractions && answerSnapshot.clarificationInteractions.length > 0
      ? JSON.stringify(answerSnapshot.clarificationInteractions, null, 2)
      : 'No conversation history';
    
    return {
      questionType: question.type,
      questionDifficulty: `Grade ${contextualData.questionContext.grade}, ${contextualData.questionContext.proficiency}`,
      studentLevel: `Grade ${contextualData.studentContext.grade}, ${contextualData.studentContext.proficiency}`,
      difficultyGap: contextualData.difficultyGap > 0 ? `+${contextualData.difficultyGap}` : contextualData.difficultyGap,
      contextDescription: contextualData.contextDescription,
      topicId: question.topicId || 'General',
      questionDescription: question.description,
      questionOptions,
      studentResponse,
      conversationHistory,
      parametersText,
      scaleText,
      reasonCodesText,
      scenarioSection,
      isThinkingProfiling,
      belowLevelThreshold: sails.config.custom.thinkingProfile.belowLevelThreshold,
      aboveLevelThreshold: sails.config.custom.thinkingProfile.aboveLevelThreshold
    };
  },

  /**
   * Validate AI analysis output
   * 
   * @private
   */
  _validateAIAnalysis: function(aiAnalysis) {
    const { assessedParameters } = aiAnalysis;
    
    // Validate using thinking_profile_parameters helper
    const validation = thinkingProfileParams.validateAssessment(assessedParameters);
    
    if (!validation.valid) {
      sails.log.warn('AI analysis validation errors:', validation.errors);
      // Log but don't fail - AI might have good reasons
    }
    
    // Ensure overall thinking quality is valid
    if (aiAnalysis.overallThinkingQuality) {
      const quality = aiAnalysis.overallThinkingQuality;
      if (quality < 1 || quality > 5) {
        sails.log.warn(`Invalid overallThinkingQuality: ${quality}, setting to null`);
        aiAnalysis.overallThinkingQuality = null;
      }
    }
    
    return aiAnalysis;
  },

  /**
   * Compare with student's historical cognitive profile
   * 
   * @private
   */
  _compareWithHistory: async function(studentId, analysis) {
    const { assessedParameters } = analysis;
    
    // Fetch student's previous thinking profile snapshots
    const previousSnapshots = await ThinkingProfileSnapshot.find({
      userId: studentId,
      analysisStatus: 'completed'
    })
    .sort('createdAt DESC')
    .limit(5); // Last 5 snapshots for comparison
    
    if (previousSnapshots.length === 0) {
      return {
        isFirstAssessment: true,
        improved: [],
        declined: [],
        consistent: []
      };
    }
    
    // Build historical averages for each parameter
    const historicalAverages = {};
    const parameterCounts = {};
    
    for (const snapshot of previousSnapshots) {
      // Handle both old format (signalSet) and new format (assessedParameters)
      const snapshotParams = snapshot.assessedParameters || this._extractParametersFromSignalSet(snapshot.signalSet);
      
      for (const [paramName, paramData] of Object.entries(snapshotParams)) {
        if (paramData.score) {
          if (!historicalAverages[paramName]) {
            historicalAverages[paramName] = 0;
            parameterCounts[paramName] = 0;
          }
          historicalAverages[paramName] += paramData.score;
          parameterCounts[paramName]++;
        }
      }
    }
    
    // Calculate averages
    for (const paramName in historicalAverages) {
      historicalAverages[paramName] = historicalAverages[paramName] / parameterCounts[paramName];
    }
    
    // Compare current with historical
    const improved = [];
    const declined = [];
    const consistent = [];
    
    for (const [paramName, paramData] of Object.entries(assessedParameters)) {
      if (historicalAverages[paramName]) {
        const currentScore = paramData.score;
        const historicalScore = historicalAverages[paramName];
        const difference = currentScore - historicalScore;
        
        if (difference >= 0.5) {
          improved.push({
            parameter: paramName,
            previousAverage: Math.round(historicalScore * 10) / 10,
            current: currentScore,
            improvement: Math.round(difference * 10) / 10
          });
        } else if (difference <= -0.5) {
          declined.push({
            parameter: paramName,
            previousAverage: Math.round(historicalScore * 10) / 10,
            current: currentScore,
            decline: Math.round(Math.abs(difference) * 10) / 10
          });
        } else {
          consistent.push({
            parameter: paramName,
            average: Math.round(historicalScore * 10) / 10,
            current: currentScore
          });
        }
      }
    }
    
    return {
      isFirstAssessment: false,
      previousSnapshotCount: previousSnapshots.length,
      improved,
      declined,
      consistent,
      historicalAverages
    };
  },

  /**
   * Extract parameters from old signalSet format (backward compatibility)
   * 
   * @private
   */
  _extractParametersFromSignalSet: function(signalSet) {
    if (!signalSet || typeof signalSet !== 'object') {
      return {};
    }
    
    // Convert signalSet (thinking-profiling format) to assessedParameters format
    const parameters = {};
    
    for (const [techniqueName, techniqueData] of Object.entries(signalSet)) {
      if (techniqueData.maturityLevel) {
        parameters[techniqueName] = {
          score: techniqueData.maturityLevel,
          evidence: techniqueData.maturityReasoning || 'Extracted from signalSet',
          reason_code: 'DEMONSTRATED_CLEARLY'
        };
      }
    }
    
    return parameters;
  },

  /**
   * Create thinking profile snapshot record
   * 
   * @private
   */
  _createSnapshot: async function(params) {
    const { context, contextualData, analysis, historicalComparison } = params;
    const { answerSnapshot, question, assessment } = context;
    
    // Determine scenario archetype ID
    let scenarioArchetypeId = 'GENERAL_PROBLEM_SOLVING'; // Default
    
    if (assessment?.assessmentType === 'thinking-profiling' && question.scenarioArchetypeId) {
      scenarioArchetypeId = question.scenarioArchetypeId;
    }
    
    // Build snapshot data
    const snapshotData = {
      answerSnapshotId: answerSnapshot.id,
      userId: answerSnapshot.studentId,
      problemId: question.id,
      assessmentId: answerSnapshot.assessmentId || null,
      attemptNumber: answerSnapshot.attemptNumber || 1,
      scenarioArchetypeId,
      
      // New format: assessedParameters
      assessedParameters: analysis.assessedParameters,
      overallThinkingQuality: analysis.overallThinkingQuality,
      
      // Contextual data
      questionDifficultyLevel: contextualData.questionDifficultyLevel,
      studentTopicSkillLevel: contextualData.studentTopicSkillLevel,
      difficultyGap: contextualData.difficultyGap,
      contextualWeightage: contextualData.contextualWeightage,
      
      // Historical comparison
      comparedToOwnHistory: historicalComparison,
      
      // Scenario-specific (for thinking-profiling questions)
      scenarioSpecificAssessment: analysis.scenarioSpecificAssessment || null,
      
      // For backward compatibility with old format
      signalSet: this._buildSignalSetFromParameters(analysis.assessedParameters, scenarioArchetypeId),
      
      // Maturity notes
      maturityRelativeNotes: {
        studentContext: {
          questionGrade: contextualData.questionContext.grade,
          questionProficiency: contextualData.questionContext.proficiency,
          studentGrade: contextualData.studentContext.grade,
          studentProficiency: contextualData.studentContext.proficiency,
          difficultyGap: contextualData.difficultyGap,
          contextDescription: contextualData.contextDescription
        },
        historicalComparison: {
          isFirstAssessment: historicalComparison.isFirstAssessment,
          improved: historicalComparison.improved,
          declined: historicalComparison.declined
        }
      },
      
      // Versioning
      versioning: {
        profileVersion: 1,
        analysisDate: new Date().toISOString(),
        analyzerModel: 'thinking-profiler-v2.0',
        scenarioArchetypeVersion: '1.0',
        analysisContext: {
          scenarioArchetypeId,
          focusTechniques: Object.keys(analysis.assessedParameters),
          assessmentType: assessment?.assessmentType || 'traditional'
        },
        revisionHistory: []
      },
      
      // Metadata
      analysisStatus: 'completed',
      confidenceScore: 0.85, // Could be derived from AI confidence
      analysisMetadata: analysis.aiMetadata
    };
    
    // Create snapshot
    const snapshot = await ThinkingProfileSnapshot.create(snapshotData).fetch();
    
    sails.log.info(`Created ThinkingProfileSnapshot: ${snapshot.id} for student: ${answerSnapshot.studentId}`);
    
    return snapshot;
  },

  /**
   * Build signalSet from assessedParameters (backward compatibility)
   * 
   * @private
   */
  _buildSignalSetFromParameters: function(assessedParameters, scenarioArchetypeId) {
    const signalSet = {};
    
    for (const [paramName, paramData] of Object.entries(assessedParameters)) {
      signalSet[paramName] = {
        metrics: {
          observedScore: paramData.score
        },
        patterns: [paramData.reason_code],
        maturityLevel: paramData.score,
        maturityReasoning: paramData.evidence,
        evidenceIds: [`ev-${paramName}`]
      };
    }
    
    return signalSet;
  },

  /**
   * Get thinking profile summary for student
   * 
   * @param {string} studentId - Student ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Summary of student's thinking profile
   */
  getStudentThinkingProfileSummary: async function(studentId, options = {}) {
    const { limit = 10, scenarioArchetypeId = null } = options;
    
    // Build query criteria
    const criteria = {
      userId: studentId,
      analysisStatus: 'completed'
    };
    
    if (scenarioArchetypeId) {
      criteria.scenarioArchetypeId = scenarioArchetypeId;
    }
    
    // Fetch snapshots
    const snapshots = await ThinkingProfileSnapshot.find(criteria)
      .sort('createdAt DESC')
      .limit(limit);
    
    if (snapshots.length === 0) {
      return {
        studentId,
        totalSnapshots: 0,
        message: 'No thinking profile data available'
      };
    }
    
    // Calculate aggregate statistics
    const parameterStats = {};
    const overallQualities = [];
    
    for (const snapshot of snapshots) {
      // Handle both formats
      const params = snapshot.assessedParameters || this._extractParametersFromSignalSet(snapshot.signalSet);
      
      for (const [paramName, paramData] of Object.entries(params)) {
        if (!parameterStats[paramName]) {
          parameterStats[paramName] = {
            scores: [],
            count: 0,
            average: 0
          };
        }
        parameterStats[paramName].scores.push(paramData.score);
        parameterStats[paramName].count++;
      }
      
      if (snapshot.overallThinkingQuality) {
        overallQualities.push(snapshot.overallThinkingQuality);
      }
    }
    
    // Calculate averages
    for (const paramName in parameterStats) {
      const stat = parameterStats[paramName];
      stat.average = Math.round((stat.scores.reduce((a, b) => a + b, 0) / stat.count) * 10) / 10;
      stat.trend = this._calculateTrend(stat.scores);
    }
    
    // Overall thinking quality average
    const avgOverallQuality = overallQualities.length > 0
      ? Math.round((overallQualities.reduce((a, b) => a + b, 0) / overallQualities.length) * 10) / 10
      : null;
    
    // Identify strengths and weaknesses
    const strengths = [];
    const weaknesses = [];
    
    for (const [paramName, stat] of Object.entries(parameterStats)) {
      if (stat.average >= 4) {
        strengths.push({ parameter: paramName, average: stat.average, trend: stat.trend });
      } else if (stat.average <= 2) {
        weaknesses.push({ parameter: paramName, average: stat.average, trend: stat.trend });
      }
    }
    
    return {
      studentId,
      totalSnapshots: snapshots.length,
      dateRange: {
        earliest: snapshots[snapshots.length - 1].createdAt,
        latest: snapshots[0].createdAt
      },
      overallThinkingQuality: avgOverallQuality,
      parameterStatistics: parameterStats,
      strengths: strengths.sort((a, b) => b.average - a.average),
      weaknesses: weaknesses.sort((a, b) => a.average - b.average),
      recentSnapshots: snapshots.slice(0, 3).map(s => ({
        id: s.id,
        date: s.createdAt,
        overallQuality: s.overallThinkingQuality,
        parametersAssessed: Object.keys(s.assessedParameters || {}).length
      }))
    };
  },

  /**
   * Calculate trend from score array
   * 
   * @private
   */
  _calculateTrend: function(scores) {
    if (scores.length < 2) return 'insufficient_data';
    
    const recent = scores.slice(-3); // Last 3 scores
    const older = scores.slice(0, -3); // Older scores
    
    if (older.length === 0) return 'new';
    
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
    
    const diff = recentAvg - olderAvg;
    
    if (diff > 0.3) return 'improving';
    if (diff < -0.3) return 'declining';
    return 'stable';
  }

};

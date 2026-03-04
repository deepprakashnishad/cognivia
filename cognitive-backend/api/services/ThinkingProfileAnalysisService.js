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
      const aiAnalysis = await this._computeThinkingMetrics(context, contextualData);
      
      // 4. Validate AI output
      const validatedAnalysis = this._validateThinkingMetrics(aiAnalysis);
      
      // 5. Compare with student history
      const historicalComparison = await this._compareWithHistory(
        context.answerSnapshot.userId,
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
      const isTransient = error.message.includes('unavailable') || 
                         error.message.includes('connection');
      
      sails.log.error(
        `ThinkingProfileAnalysisService.analyzeThinkingProfile error (${isTransient ? 'transient' : 'permanent'}):`,
        error
      );
      
      // DON'T CREATE incomplete snapshots — rethrow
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
    const question = await Question.findOne({ id: answerSnapshot.problemId });
    if (!question) {
      throw new Error(`Question not found: ${answerSnapshot.problemId}`);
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
        studentId: answerSnapshot.userId,
        topicId: question.topicId
      });
    }

    // Fetch student's cognitive profile
    const cognitiveProfile = await GlobalCognitiveProfile.findOne({
      studentId: answerSnapshot.userId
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
    const { question, studentTopicSkill, answerSnapshot } = context;

    const questionDifficulty = question.difficultyLevel || 1;

    // Source of truth: cognitiveDifficultyScore (AdaptiveSkillUpdateService managed)
    // This field represents the student's current skill level for the topic,
    // derived from convergent evidence across multiple attempts.
    let studentSkillLevel;
    let inferenceSource;
    
    if (studentTopicSkill && typeof studentTopicSkill.cognitiveDifficultyScore === 'number') {
      // Use the authoritative cognitive difficulty score maintained by AdaptiveSkillUpdateService
      studentSkillLevel = studentTopicSkill.cognitiveDifficultyScore;
      inferenceSource = 'cognitiveDifficultyScore';
      
      sails.log.debug(
        `[ThinkingProfileAnalysisService] Using cognitiveDifficultyScore=${studentSkillLevel} ` +
        `for userId=${answerSnapshot.userId}, topicId=${question.topicId}`
      );
    } else {
      // StudentTopicSkill doesn't exist or cognitiveDifficultyScore not yet computed
      // Fall back to grade-based baseline
      try {
        const student = await Student.findOne({ userId: answerSnapshot.userId });
        if (student?.grade) {
          studentSkillLevel = grading.getDifficultyScore(student.grade, 'Novice');
          inferenceSource = 'grade-default';
          
          sails.log.debug(
            `[ThinkingProfileAnalysisService] No cognitiveDifficultyScore found; ` +
            `using student grade baseline: ${student.grade} → difficulty ${studentSkillLevel}`
          );
        } else {
          studentSkillLevel = 1;
          inferenceSource = 'system-minimum';
          
          sails.log.warn(
            `[ThinkingProfileAnalysisService] No student grade found for userId=${answerSnapshot.userId}; ` +
            `using system minimum difficulty=1`
          );
        }
      } catch (gradeErr) {
        studentSkillLevel = 1;
        inferenceSource = 'system-minimum';
        
        sails.log.warn(
          `[ThinkingProfileAnalysisService] Could not resolve student grade for userId=${answerSnapshot.userId}:`,
          gradeErr.message
        );
      }
    }
    
    // Calculate difficulty gap (question difficulty - student skill level)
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
      skillLevelInferenceSource: inferenceSource, // Track how skill level was determined
      difficultyGap,
      contextualWeightage,
      contextDescription,
      questionContext: {
        grade: questionContext.gradeCode,
        proficiency: questionContext.proficiencyLabel
      },
      studentContext: {
        grade: studentContext.gradeCode,
        proficiency: studentContext.proficiencyLabel
      }
    };
  },

  /**
   * Deterministic thinking profile analysis.
   *
   * Derives cognitive indicators purely from AnswerSnapshot data,
   * ResponseEvaluation scores (if already available), and contextualData.
   * No AI is called. Output structure is identical to the former AI version.
   *
   * @private
   */
  _computeThinkingMetrics: async function(context, contextualData) {
    const { answerSnapshot } = context;
    const startTime = Date.now();

    // ── Fetch ResponseEvaluation if it already exists ─────────────────────
    // Both pipelines run fire-and-forget; RE may or may not be ready yet.
    // CRITICAL REQUIREMENT: ResponseEvaluation must be present to proceed.
    let re = null;
    try {
      re = await ResponseEvaluation.findOne({ answerSnapshotId: answerSnapshot.id });
      if(!re) {
        sails.log.error(
          `[ThinkingProfileAnalysisService] ResponseEvaluation not found for ` +
          `answerSnapshotId=${answerSnapshot.id} — cannot proceed without evaluation data`
        );
        throw new Error(
          `ResponseEvaluation not found for answerSnapshotId=${answerSnapshot.id}. ` +
          `Response evaluation must complete before thinking profile analysis. ` +
          `Retry this analysis later.`
        );
      }
    } catch (error) { 
      // Database/adapter errors = CRITICAL failure
      if (error.name === 'AdapterError' || error.name === 'OperationalError') {
        sails.log.error(
          `[ThinkingProfileAnalysisService] CRITICAL: ResponseEvaluation fetch failed ` +
          `for answerSnapshotId=${answerSnapshot.id}:`,
          error.message
        );
        throw new Error(
          `Cannot proceed with analysis: ResponseEvaluation service unavailable. ` +
          `Retry this analysis later. Error: ${error.message}`
        );
      }
      // Other errors also propagate (unexpected behavior)
      throw error;
     }

    // ── Raw score inputs ──────────────────────────────────────────────────
    // percentageScore is stored 0-1 in the model.
    const percentageScore = (typeof re?.percentageScore === 'number')
      ? re.percentageScore
      : 0.5; // neutral when no evaluation yet

    // Derive content / communication from rubricScores if present.
    const rubric         = re?.rubricScores || {};
    const rubricValues   = Object.values(rubric);
    const rubricNorm = (key) => {
      const entry = rubric[key];
      if (!entry) return null;

      // Format A: { score, maxScore }
      if (typeof entry.score === 'number' && entry.maxScore > 0) {
        return entry.score / entry.maxScore;
      }

      // Format B: { overallScore: 0-100 }
      if (typeof entry.overallScore === 'number') {
        return entry.overallScore / 100;
      }

      // Format C: { score: 0-100 }
      if (typeof entry.score === 'number' && entry.score > 1) {
        return entry.score / 100;
      }

      // Format D: already normalized 0-1
      if (typeof entry.score === 'number') {
        return entry.score;
      }

      return null;
    };

    // Content: prefer explicit rubric key, else fall back to overall percentage.
    const contentEval = rubricNorm('content')
      ?? rubricNorm('problemFraming')
      ?? rubricNorm('solutionAlignment')
      ?? percentageScore;

    // Communication: prefer explicit rubric key, else fall back.
    const commEval = rubricNorm('communication')
      ?? rubricNorm('clarificationQuality')
      ?? percentageScore;

    // Correctness signal (1 = correct, 0 = incorrect, 0.5 = unknown).
    const correctnessSignal = re?.isCorrect === true ? 1
      : re?.isCorrect === false ? 0
      : percentageScore;

    // Strengths / areas available from RE (arrays or empty).
    const strengthCount =
      Array.isArray(re?.strengths) && re.strengths.length > 0
        ? re.strengths.length
        : Array.isArray(re?.detailedBreakdown?.strengths)
          ? re.detailedBreakdown.strengths.length
          : 0;

    const improvementCount =
      Array.isArray(re?.areasForImprovement) && re.areasForImprovement.length > 0
        ? re.areasForImprovement.length
        : Array.isArray(re?.detailedBreakdown?.areasForImprovement)
          ? re.detailedBreakdown.areasForImprovement.length
          : 0;

    // ── Contextual inputs ─────────────────────────────────────────────────
    const difficultyGap       = contextualData.difficultyGap;         // can be negative
    const contextualWeightage = contextualData.contextualWeightage;   // 0.7 – 1.3 typically

    // ── Difficulty multiplier ─────────────────────────────────────────────
    // Softened scaling: max ±0.3 swing regardless of gap magnitude.
    // Prevents cognitive inflation when attempting much harder questions.
    const difficultyFactor =
      1 +
      Math.sign(difficultyGap) *
      Math.min(Math.abs(difficultyGap) * 0.02, 0.3);

    // ── Overall Thinking Quality (0-1) ────────────────────────────────────
    const safeContent   = typeof contentEval === 'number' ? contentEval : percentageScore;
    const safeComm      = typeof commEval    === 'number' ? commEval    : percentageScore;
    const rubricAverage = (safeContent + safeComm) / 2;
    const rawQuality           = (percentageScore * 0.6 + rubricAverage * 0.4)
                                  * contextualWeightage
                                  * difficultyFactor;
    const overallThinkingQuality = Math.max(0, Math.min(1, rawQuality));

    // ── Helper: normalised score → 1-5 scale ─────────────────────────────
    const toFive = (n) => Math.max(1, Math.min(5, Math.round(1 + n * 4)));

    const scoreLabel = (n) =>
      n >= 0.7 ? 'DEMONSTRATED_CLEARLY' :
      n >= 0.4 ? 'PARTIALLY_DEMONSTRATED' :
                 'NEEDS_IMPROVEMENT';

    // ── Assessed Parameters ───────────────────────────────────────────────

    // 1. accuracyConsistency — how close to correct the answer was.
    const accuracyScore = (correctnessSignal * 0.7 + percentageScore * 0.3);

    // 2. conceptualClarity — depth of content understanding.
    const conceptScore  = Math.max(0, Math.min(1,
      contentEval * 0.8 + (strengthCount > 0 ? 0.2 : 0)
    ));

    // 3. communicationEffectiveness — how clearly ideas were expressed.
    const commScore     = commEval;

    // 4. challengeHandling — performance relative to difficulty.
    //    High gap + good score = strong stretch performance.
    const stretchBonus        = difficultyGap > 0 ? Math.min(difficultyGap * 0.02, 0.2) : 0;
    const penaltyForEasy      = difficultyGap < -5 ? Math.abs(difficultyGap) * 0.01 : 0;
    const challengeScore      = Math.max(0, Math.min(1,
      percentageScore +
      stretchBonus * (1 - percentageScore) -
      penaltyForEasy
    ));

    // 5. improvementTrajectory — scaled-down quality when more weaknesses exist.
    //    Reflects growth potential without inflating mastery score.
    const trajectoryScore = Math.max(0, Math.min(1,
      overallThinkingQuality * (1 - Math.min(improvementCount * 0.03, 0.2))
    ));

    // ── Scenario Classification ───────────────────────────────────────────
    let scenarioType;
    if (difficultyGap > 2) {
      scenarioType = 'overreachAttempt';
    } else if (difficultyGap < -2) {
      scenarioType = 'underChallenge';
    } else {
      scenarioType = 'atLevelPerformance';
    }

    let performanceBand;
    if (scenarioType === 'overreachAttempt') {
      performanceBand = percentageScore >= 0.7 ? 'strong' : percentageScore >= 0.4 ? 'developing' : 'struggling';
    } else if (scenarioType === 'underChallenge') {
      performanceBand = percentageScore >= 0.9 ? 'mastery' : percentageScore >= 0.7 ? 'competent' : 'developing';
    } else {
      performanceBand = percentageScore >= 0.8 ? 'strong' : percentageScore >= 0.5 ? 'developing' : 'struggling';
    }

    return {
      assessedParameters: {
        accuracyConsistency: {
          score:       toFive(accuracyScore),
          evidence:    `Score accuracy: ${Math.round(percentageScore * 100)}%, correctness: ${re?.isCorrect ?? 'unknown'}`,
          reason_code: scoreLabel(accuracyScore),
        },
        conceptualClarity: {
          score:       toFive(conceptScore),
          evidence:    `Content evaluation: ${Math.round(contentEval * 100)}%, strengths identified: ${strengthCount}`,
          reason_code: scoreLabel(conceptScore),
        },
        communicationEffectiveness: {
          score:       toFive(commScore),
          evidence:    `Communication evaluation: ${Math.round(commEval * 100)}%`,
          reason_code: scoreLabel(commScore),
        },
        challengeHandling: {
          score:       toFive(challengeScore),
          evidence:    `Difficulty gap: ${difficultyGap > 0 ? '+' : ''}${difficultyGap}, adjusted score: ${Math.round(challengeScore * 100)}%`,
          reason_code: scoreLabel(challengeScore),
        },
        improvementTrajectory: {
          score:       toFive(trajectoryScore),
          evidence:    `Overall quality: ${Math.round(overallThinkingQuality * 100)}%, improvement areas: ${improvementCount}`,
          reason_code: scoreLabel(trajectoryScore),
        },
      },
      overallThinkingQuality,
      scenarioSpecificAssessment: {
        scenarioType,
        performanceBand,
        cognitiveStretch: difficultyGap,
      },
      analysisMetadata: {
        processingTimeMs:        Date.now() - startTime,
        analysisVersion:         '3.0-deterministic',
        deterministic:           true,
        responseEvaluationFound: re !== null,
        analysisStatus:          re !== null ? 'complete' : 'partial',
      },
    };
  },

  /**
   * Validate AI analysis output
   * 
   * @private
   */
  _validateThinkingMetrics: function(aiAnalysis) {
    const { assessedParameters } = aiAnalysis;
    
// Only validate parameter names for AI-generated analysis.
    // Deterministic analysis uses its own parameter set and does not need
    // to conform to thinking_profile_parameters.js key names.
    if (!aiAnalysis.analysisMetadata?.deterministic) {
      const validation = thinkingProfileParams.validateAssessment(assessedParameters);
      if (!validation.valid) {
        sails.log.warn('AI analysis validation errors:', validation.errors);
      }
    }
    
    // Ensure overall thinking quality is within 0–1 scale
    if (aiAnalysis.overallThinkingQuality !== undefined && aiAnalysis.overallThinkingQuality !== null) {
      const quality = aiAnalysis.overallThinkingQuality;
      if (typeof quality !== 'number' || quality < 0 || quality > 1) {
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

    // Resolve full archetype definition — denormalized so cognitive pipeline
    // calculations remain independent of config changes after the fact.
    const scenarioArchetype = scenarioArchetypes.getScenarioArchetypeById(scenarioArchetypeId) || null;

    // Build snapshot data
    const snapshotData = {
      answerSnapshotId: answerSnapshot.id,
      userId: answerSnapshot.userId,
      problemId: question.id,
      assessmentId: answerSnapshot.assessmentId || null,
      attemptNumber: answerSnapshot.attemptNumber || 1,
      scenarioArchetypeId,
      scenarioArchetype,

      // New format: assessedParameters
      assessedParameters: analysis.assessedParameters,
      overallThinkingQuality: typeof analysis.overallThinkingQuality === 'number'
        ? Math.round(analysis.overallThinkingQuality * 100) / 100
        : analysis.overallThinkingQuality,
      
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
      analysisStatus: analysis.analysisMetadata?.responseEvaluationFound ? 'completed' : 'partial',
      confidenceScore: analysis.analysisMetadata?.responseEvaluationFound
        ? ((historicalComparison.previousSnapshotCount ?? 0) >= 3 ? 0.95 : 0.85)
        : 0.6,
      analysisMetadata: analysis.analysisMetadata
    };
    
    // Create snapshot
    const snapshot = await ThinkingProfileSnapshot.create(snapshotData).fetch();
    
    sails.log.info(`Created ThinkingProfileSnapshot: ${snapshot.id} for student: ${answerSnapshot.userId}`);
    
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

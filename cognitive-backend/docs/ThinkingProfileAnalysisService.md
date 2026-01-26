# ThinkingProfileAnalysisService

## Overview
Analyzes student's cognitive approach and creates evidence-based thinking profiles separate from knowledge assessment.

## Key Principles
- **Separation**: Thinking (70% weight) vs Knowledge (30% weight) - never mixed
- **Evidence-Based**: Only assesses observable cognitive behaviors
- **Contextual**: Considers question difficulty vs student skill level
- **Standardized**: Uses 12 parameters from `thinking_profile_parameters.js`
- **Internal Use**: Results guide personalized learning, not shown to students

## Core Methods

### `analyzeThinkingProfile({ answerSnapshotId })`
Main analysis method. Creates ThinkingProfileSnapshot with cognitive assessment.

**Returns:** `ThinkingProfileSnapshot` object

### `analyzeBatch(answerSnapshotIds)`
Batch process multiple answer snapshots.

**Returns:** Array of results with success/error status

### `getStudentThinkingProfileSummary(studentId, options)`
Get aggregate thinking profile statistics for a student.

**Options:**
- `limit`: Number of recent snapshots (default: 10)
- `scenarioArchetypeId`: Filter by scenario type (optional)

**Returns:** Summary with strengths, weaknesses, trends

## Analysis Pipeline

```
1. Gather Context
   ├─ AnswerSnapshot (response + conversation)
   ├─ Question (type, difficulty, topic)
   ├─ Assessment (type, mode)
   ├─ StudentTopicSkill (skill level)
   └─ CognitiveProfile (history)

2. Calculate Contextual Weightage
   ├─ Difficulty Gap = questionDifficulty - studentSkill
   ├─ Gap < -1: Below level (weightage 0.5)
   ├─ Gap -1 to +1: At level (weightage 1.0)
   └─ Gap > +1: Above level (weightage 1.5)

3. AI Analysis
   ├─ Standardized prompt with parameters
   ├─ Evidence-based assessment only
   ├─ JSON output with scores + reasoning
   └─ Temperature: 0.3 (consistent analysis)

4. Validation
   ├─ Validate against parameter config
   ├─ Check score ranges (1-5)
   └─ Verify evidence provided

5. Historical Comparison
   ├─ Compare with last 5 snapshots
   ├─ Track improved/declined/consistent
   └─ Calculate trends

6. Create Snapshot
   ├─ ThinkingProfileSnapshot record
   ├─ Include contextual data
   └─ Link to AnswerSnapshot
```

## Contextual Evaluation

### Difficulty Gap Impact
| Gap | Context | Weightage | Interpretation |
|-----|---------|-----------|----------------|
| < -1 | Below level | 0.5 | Solved by memory, thinking less critical |
| -1 to +1 | At level | 1.0 | Normal thinking expected |
| > +1 | Above level | 1.5 | Strong thinking required |

**Example:**
- Student: Grade 5, Intermediate (difficulty level 23)
- Question: Grade 4, Advanced (difficulty level 20)
- Gap: 20 - 23 = -3 (below level)
- Weightage: 0.5 (student likely solved by existing knowledge)

## Standard Parameters (12)

From `thinking_profile_parameters.js`:

### Analytical (3)
- `problem_decomposition` - Breaking complex problems into parts
- `edge_case_awareness` - Considering boundary conditions
- `pattern_recognition` - Identifying similarities

### Critical Thinking (2)
- `assumption_identification` - Recognizing assumptions
- `tradeoff_analysis` - Weighing pros/cons

### Metacognitive (3)
- `clarification_seeking` - Asking relevant questions
- `metacognition` - Awareness of own thinking
- `self_correction` - Catching mistakes

### Methodological (3)
- `structured_approach` - Logical problem-solving
- `constraint_management` - Working within limitations
- `iterative_refinement` - Multiple improvement passes

### Creative (1)
- `creative_thinking` - Novel approaches

## Universal Scale (1-5)
1. **Not Demonstrated** - No evidence
2. **Emerging** - Basic attempt
3. **Developing** - Inconsistent application
4. **Proficient** - Consistent, effective
5. **Advanced** - Exceptional, nuanced

## Output Structure

### ThinkingProfileSnapshot Fields
```javascript
{
  // Context
  answerSnapshotId: string,
  questionDifficultyLevel: 1-60,
  studentTopicSkillLevel: 1-60,
  difficultyGap: number,
  contextualWeightage: 0.5-2.0,
  
  // Assessment
  assessedParameters: {
    parameter_name: {
      score: 1-5,
      evidence: string,
      reason_code: string
    }
  },
  overallThinkingQuality: 1-5,
  
  // Historical
  comparedToOwnHistory: {
    isFirstAssessment: boolean,
    improved: [...],
    declined: [...],
    consistent: [...]
  },
  
  // Scenario-specific (thinking-profiling only)
  scenarioSpecificAssessment: {
    techniquesObserved: [...],
    maturityLevel: 1-5,
    strengths: [...],
    areasForGrowth: [...]
  }
}
```

## Reason Codes
- `DEMONSTRATED_CLEARLY` - Explicit evidence in response
- `INFERRED_FROM_APPROACH` - Implicit in methodology
- `INCOMPLETE_APPLICATION` - Started but didn't complete
- `EXCEPTIONAL_EXECUTION` - Above expected level

## Usage Example

```javascript
// Analyze single response
const snapshot = await ThinkingProfileAnalysisService.analyzeThinkingProfile({
  answerSnapshotId: 'ans-123'
});

// Get student summary
const summary = await ThinkingProfileAnalysisService.getStudentThinkingProfileSummary(
  'student-456',
  { limit: 10 }
);

console.log('Strengths:', summary.strengths);
console.log('Weaknesses:', summary.weaknesses);
console.log('Overall Quality:', summary.overallThinkingQuality);
```

## Configuration

### `config/custom.js`
```javascript
thinkingProfile: {
  belowLevelThreshold: -1,
  aboveLevelThreshold: 1,
  weightage: {
    belowLevel: 0.5,
    atLevel: 1.0,
    aboveLevel: 1.5
  }
}
```

Adjust thresholds to change contextual sensitivity.

## Integration Points

### Models
- `ThinkingProfileSnapshot` - Output storage
- `AnswerSnapshot` - Input (response + conversation)
- `Question` - Context (difficulty, type)
- `StudentTopicSkill` - Skill level
- `CognitiveProfile` - Historical patterns

### Services
- `aiService` - AI analysis calls
- Uses `thinking_profile_parameters.js` - Standard parameters
- Uses `scenario_archetypes.js` - Thinking-profiling scenarios
- Uses `grading.js` - Difficulty conversion

## Future Enhancements
- Real-time feedback during conversation
- Adaptive questioning based on thinking gaps
- Teacher dashboard for class-wide thinking trends
- Personalized thinking skill development plans

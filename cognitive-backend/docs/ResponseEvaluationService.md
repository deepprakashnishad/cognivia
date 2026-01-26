# ResponseEvaluationService

## Overview
Evaluates student responses for correctness and knowledge/skill assessment (30% weight in overall assessment).

**Separation**: Never mixes with ThinkingProfileAnalysisService (70% weight) - two independent scoring layers.

## Core Methods

### `evaluateResponse({ answerSnapshotId })`
Main evaluation method. Creates ResponseEvaluation with scores and feedback.

**Returns:** `ResponseEvaluation` object

### `evaluateBatch(answerSnapshotIds)`
Batch process multiple answer snapshots.

**Returns:** Array of results with success/error status

### `getStudentEvaluationSummary(studentId, options)`
Get aggregate evaluation statistics for a student.

**Options:**
- `limit`: Number of recent evaluations (default: 20)
- `assessmentId`: Filter by assessment (optional)

## Evaluation Pipeline

```
1. Gather Context
   ├─ AnswerSnapshot (student response)
   ├─ Question (type, answer, intent)
   └─ Assessment (context)

2. Determine Method
   ├─ Objective: MCQ, true/false, numeric, matching, etc.
   └─ Subjective: essay, short-answer, code, etc.

3. Evaluate
   ├─ Objective: Auto-grade against correctAnswer
   └─ Subjective: AI-grade using assessmentIntent

4. Create ResponseEvaluation
   ├─ Scores (actual + percentage)
   ├─ Justification
   ├─ Feedback
   └─ Detailed breakdown (for subjective)
```

## Objective Evaluation (Auto-Grade)

### Supported Types
- `multiple-choice` - Single correct option
- `multiple-select` - Multiple correct options (with partial credit)
- `true-false` - Binary choice
- `numeric` - Number with tolerance
- `fill-blank` - Fill in missing words
- `matching` - Match pairs
- `ordering` - Arrange in sequence

### Logic
Direct comparison with `correctAnswer` field:
```javascript
isCorrect = studentAnswer === correctAnswer
score = isCorrect ? maxScore : 0
```

### Partial Credit
For `multiple-select` and `fill-blank`:
```javascript
score = (correctCount / totalCount) × maxScore
isCorrect = score >= 70% of maxScore
```

## Subjective Evaluation (AI-Grade)

### Supported Types
- `short-answer` - Brief text response
- `essay` - Extended text response
- `code` - Code implementation
- `scenario` - Multi-part scenario analysis

### Two-Part Assessment

#### 1. Content Evaluation (Variable %)
Checks coverage based on `assessmentIntent.contentCriteria`:

**Required Points** (weighted):
```javascript
{
  point: "Define photosynthesis",
  weight: 40,
  keywords: ["light", "energy", "glucose"]
}
```
- Partial credit for partial coverage
- Keywords help AI identify coverage

**Optional Points** (bonus):
```javascript
{
  point: "Mention cellular location",
  bonusWeight: 10,
  keywords: ["chloroplast"]
}
```

**Common Misconceptions** (penalty):
```javascript
["Plants breathe CO2", "Only occurs in daytime"]
```

**Content Score:** 0-100

#### 2. Communication Evaluation (Variable %)
Four criteria from `assessmentIntent.communicationCriteria`:

- **Clarity** (default 30%): Easy to understand?
- **Structure** (default 30%): Logical flow and organization?
- **Coherence** (default 30%): Ideas well-connected?
- **Conciseness** (default 10%): Appropriately concise?

Each rated 0-100, then weighted average.

**Communication Score:** 0-100

#### 3. Final Score
```javascript
finalScore = (contentScore × contentWeight + communicationScore × communicationWeight) / 100
actualPoints = (finalScore / 100) × maxScore
isCorrect = actualPoints >= 70% of maxScore
```

### Language Flexibility
From `assessmentIntent.languageFlexibility`:

```javascript
{
  allowMultipleLanguages: true,  // Accept any language
  penalizeGrammar: false,         // Don't penalize spelling/grammar
  focusOnMeaning: true            // Prioritize understanding
}
```

**Default:** Language-agnostic evaluation unless testing language itself.

## Weightage Examples

### Math Problem
```javascript
evaluationWeightage: { content: 90, communication: 10 }
```
- 90% for correct answer and work shown
- 10% for clear explanation

### Essay Question
```javascript
evaluationWeightage: { content: 40, communication: 60 }
```
- 40% for concepts covered
- 60% for how well articulated

### Code Question
```javascript
evaluationWeightage: { content: 70, communication: 30 }
```
- 70% for correct logic
- 30% for code readability (comments, naming)

### Objective (MCQ)
```javascript
evaluationWeightage: { content: 100, communication: 0 }
```
- 100% correctness only

## Configuration

### `config/custom.js`
```javascript
responseEvaluation: {
  // Default weightage by question type
  defaultWeightage: {
    'multiple-choice': { content: 100, communication: 0 },
    'short-answer': { content: 70, communication: 30 },
    'essay': { content: 40, communication: 60 },
    'code': { content: 70, communication: 30 }
  },
  
  // Communication criteria weights (sum = 100)
  communicationCriteria: {
    clarity: 30,
    structure: 30,
    coherence: 30,
    conciseness: 10
  },
  
  // Language flexibility
  languageFlexibility: {
    allowMultipleLanguages: true,
    penalizeGrammar: false,
    focusOnMeaning: true
  }
}
```

AI can override defaults based on `question.assessmentIntent`.

## Output Structure

### ResponseEvaluation Fields
```javascript
{
  // Core scores
  isCorrect: boolean,
  score: number,              // Actual points earned
  maxScore: number,           // Maximum possible
  percentageScore: 0-1,       // Normalized score
  
  // Evaluation details
  justification: string,      // Why this score
  feedback: string,           // Constructive feedback
  
  // Detailed breakdown (subjective only)
  rubricScores: {
    content: {
      score: 0-100,
      requiredPointsCoverage: [...],
      optionalPointsCoverage: [...],
      misconceptionsDetected: [...]
    },
    communication: {
      clarity: 0-100,
      structure: 0-100,
      coherence: 0-100,
      conciseness: 0-100,
      overallScore: 0-100
    }
  },
  
  // Student guidance
  strengths: [...],
  areasForImprovement: [...],
  
  // Metadata
  evaluationType: 'auto-traditional' | 'ai-traditional',
  evaluatedBy: 'system' | 'ai-evaluator',
  evaluatedAt: timestamp
}
```

## Usage Example

```javascript
// Evaluate single response
const evaluation = await ResponseEvaluationService.evaluateResponse({
  answerSnapshotId: 'ans-123'
});

console.log('Score:', evaluation.score, '/', evaluation.maxScore);
console.log('Correct:', evaluation.isCorrect);
console.log('Feedback:', evaluation.feedback);

// Get student summary
const summary = await ResponseEvaluationService.getStudentEvaluationSummary(
  'student-456',
  { limit: 20 }
);

console.log('Average:', summary.averagePercentage, '%');
console.log('Accuracy:', summary.accuracyRate, '%');
```

## Integration Points

### Models
- `ResponseEvaluation` - Output storage
- `AnswerSnapshot` - Input (student response)
- `Question` - Context (correct answer, assessment intent)
- `Assessment` - Optional context

### Services
- `aiService` - AI evaluation calls
- Uses `response_evaluation_subjective.json` prompt template
- Independent from `ThinkingProfileAnalysisService`

### Prompt Template
`api/prompts/response_evaluation_subjective.json`
- Structured evaluation with content + communication
- Language-agnostic instructions
- JSON output format

## Key Principles

✅ **Separation**: Knowledge (30%) vs Thinking (70%) - never mixed
✅ **Language-agnostic**: Meaning over grammar
✅ **Gradient scoring**: Partial credit for partial correctness
✅ **Dual assessment**: Content + Communication
✅ **Configurable**: Defaults can be overridden per question
✅ **Transparent**: Clear justification and feedback
✅ **Evidence-based**: Keywords and coverage tracking

## Future Enhancements
- Code execution for programming questions
- Plagiarism detection
- Peer comparison analytics
- Learning path recommendations based on weak areas

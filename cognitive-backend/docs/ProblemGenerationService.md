# Problem Generation Service

AI-powered service for generating assessment questions and thinking profiling scenarios.

## Overview

The `ProblemGenerationService` generates high-quality assessment problems using AI, supporting both traditional questions (with fixed answers) and thinking profiling scenarios (conversation-based cognitive assessment).

### Key Features

- ✅ **Dual Assessment Types**: Traditional & Thinking Profiling
- ✅ **Difficulty Scale Integration**: Uses 1-60 scale with automatic grade derivation
- ✅ **Context-Aware Generation**: Personalized based on student/topic/cohort/assessment context
- ✅ **Template-Based Prompts**: Structured, validated AI prompts
- ✅ **Scenario Archetype Integration**: 12 cognitive assessment archetypes
- ✅ **Batch Generation**: Generate multiple questions efficiently
- ✅ **Multi-Provider Support**: OpenAI, Claude, Ollama
- ✅ **Automatic Validation**: Input validation and AI output verification

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 ProblemGenerationService                    │
├─────────────────────────────────────────────────────────────┤
│ 1. Validate Parameters                                      │
│ 2. Derive Grade/Proficiency (1-60 → Grade 1-12)           │
│ 3. Load Scenario Archetype (if thinking-profiling)        │
│ 4. Build AI Prompt (from templates)                       │
│ 5. Call AI (via aiService + aiProvider)                   │
│ 6. Validate AI Output                                      │
│ 7. Enrich Question (add metadata)                         │
│ 8. Save to Database (if autoSave)                         │
└─────────────────────────────────────────────────────────────┘
          │                    │                    │
          ▼                    ▼                    ▼
    ┌──────────┐      ┌──────────────┐     ┌────────────┐
    │ Prompts  │      │  aiService   │     │  Question  │
    │ Templates│◄─────┤              │────►│   Model    │
    └──────────┘      │  aiProvider  │     └────────────┘
                      └──────────────┘
```

## Usage

### Basic Traditional Question

```javascript
const question = await ProblemGenerationService.generateProblem({
  topics: ['closures', 'scope'],
  domain: 'JavaScript',
  difficultyLevel: 25,
  questionType: 'multiple-choice',
  assessmentType: 'traditional',
  createdBy: 'teacher-id'
});
```

### Thinking Profiling Scenario

```javascript
const scenario = await ProblemGenerationService.generateProblem({
  topics: ['API design', 'system constraints'],
  domain: 'Software Engineering',
  difficultyLevel: 45,
  questionType: 'scenario-analysis',
  assessmentType: 'thinking-profiling',
  scenarioArchetypeId: 'AMBIGUOUS_REQUIREMENTS',
  createdBy: 'teacher-id'
});
```

### With Context Personalization

```javascript
const question = await ProblemGenerationService.generateProblem({
  topics: ['async/await'],
  domain: 'JavaScript',
  difficultyLevel: 40,
  questionType: 'debugging',
  assessmentType: 'traditional',
  createdBy: 'teacher-id',
  
  // Optional contexts for personalization
  studentContext: {
    recentPerformance: { 'async/await': { score: 0.6, attempts: 3 } },
    weakAreas: ['error handling', 'promise chains']
  },
  
  topicContext: {
    prerequisites: ['promises', 'callbacks'],
    learningObjectives: ['Master async/await patterns']
  },
  
  cohortContext: {
    commonMistakes: ['Not using try-catch', 'Mixing patterns']
  }
});
```

### Batch Generation

```javascript
const questions = await ProblemGenerationService.generateBatch({
  count: 5,
  baseParams: {
    domain: 'Python',
    assessmentType: 'traditional',
    createdBy: 'teacher-id'
  },
  variations: [
    { topics: ['lists'], difficultyLevel: 15, questionType: 'multiple-choice' },
    { topics: ['dicts'], difficultyLevel: 25, questionType: 'code-completion' },
    { topics: ['classes'], difficultyLevel: 35, questionType: 'debugging' }
  ],
  parallel: false
});
```

## Parameters

### Required Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `topics` | Array<String> | Topics/concepts to assess |
| `domain` | String | Subject domain (e.g., "JavaScript") |
| `difficultyLevel` | Number (1-60) | Difficulty level on 1-60 scale |
| `questionType` | String | Type of question (see below) |
| `assessmentType` | String | "traditional" or "thinking-profiling" |
| `createdBy` | String | User ID creating the question |

### Conditional Parameters

| Parameter | Type | Required When | Description |
|-----------|------|---------------|-------------|
| `scenarioArchetypeId` | String | assessmentType = 'thinking-profiling' | Scenario archetype identifier |

### Optional Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `studentContext` | Object | - | Student-specific context |
| `topicContext` | Object | - | Topic-specific context |
| `cohortContext` | Object | - | Class/cohort context |
| `assessmentContext` | Object | - | Assessment session context |
| `language` | String | 'en' | Language code (ISO 639-1) |
| `temperature` | Number | 0.7 | AI temperature (0.0-1.0) |
| `autoSave` | Boolean | true | Auto-save to database |
| `provider` | String | 'openai' | AI provider |
| `model` | String | 'gpt-4' | AI model name |

## Question Types

The service supports 12 question types:

1. **multiple-choice** - Multiple choice questions with 4 options
2. **true-false** - True/false questions
3. **fill-in-blank** - Fill in the blank questions
4. **short-answer** - Short text answer questions
5. **code-completion** - Complete partial code
6. **code-correction** - Fix buggy code
7. **code-review** - Review and critique code
8. **system-design** - Design system architecture
9. **scenario-analysis** - Analyze real-world scenarios
10. **debugging** - Find and fix bugs
11. **refactoring** - Improve code quality
12. **interactive** - Multi-step interactive problems

## Difficulty Scale

The service uses a **1-60 difficulty scale** that maps to grade levels:

```
Difficulty 1-60 → Grade 1-12
Formula: grade = Math.ceil(difficultyLevel / 5)

Within each grade: 5 proficiency levels
[Novice, Beginner, Intermediate, Advanced, Expert]
```

Examples:
- difficultyLevel: 5 → Grade 1, Expert
- difficultyLevel: 15 → Grade 3, Intermediate
- difficultyLevel: 25 → Grade 5, Intermediate
- difficultyLevel: 40 → Grade 8, Advanced
- difficultyLevel: 60 → Grade 12, Expert

The AI prompt includes scale explanation and derived grade/proficiency for proper calibration.

## Scenario Archetypes

For thinking profiling assessments, use one of 12 scenario archetypes:

### Framing
- `AMBIGUOUS_REQUIREMENTS` - High ambiguity, low constraint visibility
- `HIDDEN_CONSTRAINTS` - Hidden constraints requiring discovery

### Reasoning
- `TRADEOFF_TRAP` - Competing priorities requiring justification
- `INTERDEPENDENT_DECISIONS` - Cascading decision impacts

### Decomposition
- `OVERLOADED_PROBLEM_SPACE` - Complex problem requiring breakdown
- `INCOMPLETE_INFORMATION` - Missing information requiring inference

### Abstraction
- `MISLEADING_CONTEXT` - Superficial patterns hiding true structure
- `PATTERN_BREAKER` - Known patterns don't apply

### AI Awareness
- `AI_TEMPTATION` - AI suggests appealing but wrong solution
- `AI_CONFIDENTLY_WRONG` - AI provides confident but incorrect answer

### Meta-Cognition
- `SELF_REVIEW_REQUIRED` - Must detect own errors
- `REAL_WORLD_MESSINESS` - Multiple constraints, tradeoffs, ambiguity

Each archetype defines:
- Primary/secondary cognitive techniques assessed
- Scenario biases (ambiguity, constraint visibility, etc.)
- Expected failure modes

## Context Objects

### Student Context

```javascript
studentContext: {
  // For traditional assessments
  recentPerformance: {
    'topic-name': { score: 0.75, attempts: 3 }
  },
  weakAreas: ['concept1', 'concept2'],
  learningStyle: 'visual|auditory|kinesthetic',
  
  // For thinking profiling
  cognitiveProfile: {
    'TechniqueName': { 
      averageMaturity: 3.5, 
      trend: 'improving|stable|declining' 
    }
  },
  recentPatterns: {
    'PatternName': { 
      frequency: 'high|moderate|low', 
      trend: 'increasing|stable|decreasing' 
    }
  },
  nextDevelopmentAreas: ['technique1', 'technique2']
}
```

### Topic Context

```javascript
topicContext: {
  prerequisites: ['concept1', 'concept2'],
  learningObjectives: ['objective1', 'objective2'],
  recentCoverage: ['topic1', 'topic2'],
  upcomingTopics: ['topic3', 'topic4']
}
```

### Cohort Context

```javascript
cohortContext: {
  classAverage: 0.72,
  classLevel: 'beginner|intermediate|advanced',
  commonMistakes: ['mistake1', 'mistake2'],
  
  // For thinking profiling
  averageMaturity: {
    'TechniqueName': 2.8
  },
  commonPatterns: {
    'PatternName': 'frequent|moderate|rare'
  }
}
```

### Assessment Context

```javascript
assessmentContext: {
  sessionGoal: 'diagnostic|formative|summative',
  totalQuestions: 10,
  currentQuestionNumber: 3,
  timeAvailable: 45, // minutes
  previousScenarios: ['ARCHETYPE_1', 'ARCHETYPE_2'],
  focusAreas: ['technique1', 'technique2']
}
```

## AI Output Structure

### Traditional Questions

```javascript
{
  problemStatement: "The question text",
  problemType: "multiple-choice",
  questionType: "multiple-choice",
  options: [
    { text: "Option A", isCorrect: false, explanation: "Why wrong" },
    { text: "Option B", isCorrect: true, explanation: "Why correct" }
  ],
  correctAnswer: "B",
  answerExplanation: "Detailed explanation",
  evaluationCriteria: {
    correctness: "What makes answer correct",
    partialCredit: "Partial credit criteria",
    commonMistakes: ["mistake1", "mistake2"]
  },
  metadata: {
    estimatedMinutes: 5,
    keySkills: ["skill1", "skill2"],
    prerequisites: ["concept1"],
    bloomLevel: "Application",
    tags: ["tag1", "tag2"]
  },
  hints: [
    { level: 1, text: "Gentle hint" },
    { level: 2, text: "Stronger hint" }
  ]
}
```

### Thinking Profiling Scenarios

```javascript
{
  problemStatement: "The scenario description",
  problemType: "scenario-analysis",
  questionType: "scenario-analysis",
  scenarioArchetypeId: "AMBIGUOUS_REQUIREMENTS",
  conversationStarters: [
    "What questions would you ask?",
    "How would you approach this?"
  ],
  hiddenConstraints: ["Implicit constraint 1"],
  evaluationGuidance: {
    techniqueObservables: {
      "ProblemFramingAccuracy": {
        maturity1: "No reframing",
        maturity3: "Asks clarifying questions",
        maturity5: "Actively reframes problem",
        evidencePoints: ["Initial questions", "Problem description"]
      }
    },
    conversationFlow: [
      {
        phase: "Problem Exploration",
        lookFor: ["Questions asked", "Assumptions identified"],
        techniques: ["ProblemFramingAccuracy", "UncertaintyHandling"]
      }
    ]
  },
  sampleApproaches: [
    {
      description: "Novice approach",
      characteristics: ["Jump to solution", "Miss constraints"],
      techniques: { ProblemFramingAccuracy: 1 }
    }
  ],
  metadata: {
    estimatedMinutes: 15,
    conversationDepth: "moderate",
    techniquesAssessed: ["ProblemFramingAccuracy", "ConstraintAwareness"]
  }
}
```

## Enrichment & Auto-Save

The service automatically enriches generated questions with:

- Derived grade and proficiency from difficulty level
- Age range based on grade
- Ownership metadata (createdBy, createdAt)
- AI generation metadata (provider, model, timestamp)
- Status fields (draft, active)

If `autoSave: true` (default), the enriched question is saved to the `Question` model.

## Validation

### Input Validation

Validates:
- Required fields presence and types
- Difficulty level range (1-60)
- Question type validity
- Assessment type validity
- Scenario archetype (for thinking-profiling)

### Output Validation

Validates AI response:
- Valid JSON structure
- Required fields present
- Type-specific requirements (e.g., MCQ has options)
- Thinking profiling has evaluation guidance

### Manual Validation

```javascript
const validation = ProblemGenerationService.validateQuestionStructure(questionData);
console.log(validation);
// {
//   isValid: true/false,
//   errors: ["error1", "error2"],
//   warnings: ["warning1"]
// }
```

## Error Handling

The service throws descriptive errors:

```javascript
try {
  const question = await ProblemGenerationService.generateProblem(params);
} catch (error) {
  // Possible errors:
  // - Parameter validation failed: <details>
  // - Scenario archetype not found: <id>
  // - Prompt template not found: <name>
  // - AI generation failed: <reason>
  // - AI response validation failed: <details>
  // - Failed to save problem: <reason>
}
```

## Utilities

### Get Supported Types

```javascript
const questionTypes = ProblemGenerationService.getSupportedQuestionTypes();
// Returns array of 12 question types

const assessmentTypes = ProblemGenerationService.getSupportedAssessmentTypes();
// Returns ['traditional', 'thinking-profiling']
```

### Validate Structure

```javascript
const validation = ProblemGenerationService.validateQuestionStructure(questionData);
// Returns { isValid, errors, warnings }
```

## Integration with Existing Infrastructure

### AI Service (`aiService.js`)

- **Template Loading**: Loads prompt templates from `api/prompts/`
- **Variable Replacement**: Replaces `{variable}` placeholders
- **Validation**: Validates variables against template schema
- **AI Calling**: Delegates to aiProvider

### AI Provider (`aiProvider.js`)

- **Multi-Provider**: Supports OpenAI, Claude, Ollama
- **JSON Mode**: Parses JSON responses automatically
- **Error Handling**: Handles rate limits, auth errors
- **Fallback**: Can try multiple providers

### Prompt Templates (`api/prompts/`)

- **problem_generation_traditional.json** - Traditional questions template
- **problem_generation_thinking_profiling.json** - Thinking profiling template

### Grading Utility (`api/utils/grading.js`)

- **Grade Derivation**: Maps 1-60 difficulty to grades 1-12
- **Proficiency Levels**: 5 levels per grade

### Scenario Archetypes (`config/scenario_archetypes.js`)

- **12 Archetypes**: Cognitive assessment scenarios
- **Helper Functions**: getScenarioArchetypeById(), etc.

## Performance Considerations

### Rate Limiting

- Use `parallel: false` for batch generation to avoid API rate limits
- Consider adding delays between requests for large batches

### Caching

- Prompt templates are cached in memory (1 hour TTL)
- Consider caching scenario archetypes

### Token Usage

- Traditional questions: ~2000-3000 tokens
- Thinking profiling: ~3000-4000 tokens
- Monitor usage via logs

## Testing

See `ProblemGenerationService.examples.js` for comprehensive usage examples.

### Test Traditional Question

```javascript
const question = await ProblemGenerationService.generateProblem({
  topics: ['test-topic'],
  domain: 'Test Domain',
  difficultyLevel: 30,
  questionType: 'multiple-choice',
  assessmentType: 'traditional',
  createdBy: 'test-user',
  autoSave: false
});
```

### Test Thinking Profiling

```javascript
const scenario = await ProblemGenerationService.generateProblem({
  topics: ['test-topic'],
  domain: 'Test Domain',
  difficultyLevel: 30,
  questionType: 'scenario-analysis',
  assessmentType: 'thinking-profiling',
  scenarioArchetypeId: 'AMBIGUOUS_REQUIREMENTS',
  createdBy: 'test-user',
  autoSave: false
});
```

## Future Enhancements

- [ ] Question variation generation (similar questions with tweaks)
- [ ] Difficulty adjustment based on feedback
- [ ] Multi-language support beyond English
- [ ] Custom template support
- [ ] Question quality scoring
- [ ] A/B testing for prompts
- [ ] Feedback loop for AI improvement

## Related Models

- **Question** - Stores generated questions
- **Assessment** - Uses generated questions
- **AnswerSnapshot** - Records student responses
- **ThinkingProfileSnapshot** - Stores thinking analysis
- **ResponseEvaluation** - Stores scores and feedback

## Support

For issues or questions:
1. Check examples in `ProblemGenerationService.examples.js`
2. Review prompt templates in `api/prompts/`
3. Check logs for AI call details
4. Validate parameters using utility methods

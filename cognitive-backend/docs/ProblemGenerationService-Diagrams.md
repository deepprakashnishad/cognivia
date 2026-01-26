# Problem Generation Service - Architecture Diagrams

## Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         APPLICATION LAYER                           │
│  ┌───────────────────┐  ┌────────────────────┐  ┌────────────────┐ │
│  │  Assessment API   │  │   Question API     │  │  Analytics     │ │
│  │    Controller     │  │    Controller      │  │   Dashboard    │ │
│  └─────────┬─────────┘  └─────────┬──────────┘  └────────────────┘ │
│            │                       │                                 │
│            └───────────┬───────────┘                                 │
└────────────────────────┼─────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        SERVICE LAYER                                │
│                                                                     │
│   ┌─────────────────────────────────────────────────────────────┐  │
│   │           ProblemGenerationService                          │  │
│   │                                                             │  │
│   │  generateProblem(params)                                    │  │
│   │  ├─ 1. Validate Parameters                                  │  │
│   │  ├─ 2. Derive Grade/Proficiency (difficultyLevel → grade)  │  │
│   │  ├─ 3. Load Scenario Archetype (if thinking-profiling)    │  │
│   │  ├─ 4. Build AI Prompt from Template                      │  │
│   │  ├─ 5. Call AI via aiService                              │  │
│   │  ├─ 6. Validate AI Output                                 │  │
│   │  ├─ 7. Enrich with Metadata                               │  │
│   │  └─ 8. Save to Database (if autoSave)                     │  │
│   │                                                             │  │
│   │  generateBatch(batchParams)                                 │  │
│   │  validateQuestionStructure(data)                            │  │
│   └─────────────────────────────────────────────────────────────┘  │
│                         │              │                            │
└─────────────────────────┼──────────────┼────────────────────────────┘
                          │              │
                          ▼              ▼
        ┌─────────────────────┐   ┌──────────────────┐
        │    aiService.js     │   │   Utilities      │
        │                     │   │                  │
        │ buildPrompt()       │   │ grading.js       │
        │ callAI()            │   │ scenario_        │
        │ validatePrompt()    │   │   archetypes.js  │
        └──────────┬──────────┘   └──────────────────┘
                   │
                   ▼
        ┌─────────────────────┐
        │   aiProvider.js     │
        │                     │
        │ callOpenAI()        │
        │ callClaude()        │
        │ callOllama()        │
        └──────────┬──────────┘
                   │
                   ▼
        ┌─────────────────────┐
        │   AI Providers      │
        │                     │
        │ OpenAI API          │
        │ Anthropic API       │
        │ Ollama Local        │
        └─────────────────────┘
```

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                         USER INPUT                               │
├──────────────────────────────────────────────────────────────────┤
│  topics: ['closures', 'scope']                                   │
│  domain: 'JavaScript'                                            │
│  difficultyLevel: 25                                             │
│  questionType: 'multiple-choice'                                 │
│  assessmentType: 'traditional'                                   │
│  createdBy: 'user-id'                                            │
│  studentContext: { weakAreas: ['nested functions'] }            │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  1. PARAMETER VALIDATION     │
            │     ✓ Required fields        │
            │     ✓ Types correct          │
            │     ✓ Ranges valid           │
            └──────────────┬───────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  2. GRADE DERIVATION         │
            │     difficultyLevel: 25      │
            │     ↓ (use grading.js)       │
            │     grade: 5                 │
            │     proficiency: 'Intermed..'│
            └──────────────┬───────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  3. LOAD ARCHETYPE           │
            │     (skip for traditional)   │
            └──────────────┬───────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  4. BUILD PROMPT             │
            │     Load template:           │
            │     problem_generation_      │
            │       traditional.json       │
            │                              │
            │     Inject variables:        │
            │     - topics                 │
            │     - domain                 │
            │     - difficultyLevel: 25    │
            │     - derivedGrade: 5        │
            │     - derivedProficiency     │
            │     - questionType           │
            │     - studentContext         │
            └──────────────┬───────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  5. CALL AI                  │
            │     aiService.callAI()       │
            │     ↓                        │
            │     aiProvider.callOpenAI()  │
            │     ↓                        │
            │     OpenAI API               │
            │     ↓                        │
            │     JSON Response            │
            └──────────────┬───────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  6. VALIDATE OUTPUT          │
            │     ✓ Valid JSON             │
            │     ✓ problemStatement       │
            │     ✓ options (for MCQ)      │
            │     ✓ correctAnswer          │
            └──────────────┬───────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  7. ENRICH METADATA          │
            │     + domain                 │
            │     + topics                 │
            │     + grade: 5               │
            │     + proficiency            │
            │     + ageRange: '10-11'      │
            │     + createdBy              │
            │     + createdAt              │
            │     + metadata.generatedBy   │
            │     + metadata.aiProvider    │
            └──────────────┬───────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │  8. SAVE TO DATABASE         │
            │     Question.create()        │
            │     ↓                        │
            │     questions collection     │
            └──────────────┬───────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                    GENERATED QUESTION                            │
├──────────────────────────────────────────────────────────────────┤
│  {                                                               │
│    id: '...',                                                    │
│    problemStatement: 'What is a closure?',                       │
│    options: [                                                    │
│      { text: 'A function', isCorrect: false },                   │
│      { text: 'A function with outer scope', isCorrect: true }    │
│    ],                                                            │
│    correctAnswer: 'B',                                           │
│    domain: 'JavaScript',                                         │
│    topics: ['closures', 'scope'],                                │
│    difficultyLevel: 25,                                          │
│    grade: 5,                                                     │
│    proficiency: 'Intermediate',                                  │
│    ageRange: '10-11',                                            │
│    createdBy: 'user-id',                                         │
│    metadata: { generatedBy: 'ai', aiProvider: 'openai' }        │
│  }                                                               │
└──────────────────────────────────────────────────────────────────┘
```

## Prompt Template Processing

```
┌────────────────────────────────────────────────────────────────┐
│              PROMPT TEMPLATE (JSON)                            │
├────────────────────────────────────────────────────────────────┤
│  {                                                             │
│    "name": "problem_generation_traditional",                   │
│    "variables": {                                              │
│      "topics": { "type": "array", "required": true },          │
│      "domain": { "type": "string", "required": true },         │
│      "difficultyLevel": { "type": "number", "required": true },│
│      "derivedGrade": { "type": "number", "required": true },   │
│      "questionType": { "type": "string", "required": true }    │
│    },                                                          │
│    "template": [                                               │
│      "=== DIFFICULTY SCALE ===",                               │
│      "Difficulty: {difficultyLevel}/60",                       │
│      "Grade: {derivedGrade}",                                  │
│      "",                                                       │
│      "=== REQUIREMENTS ===",                                   │
│      "Domain: {domain}",                                       │
│      "Topics: {topics.join(', ')}",                            │
│      "Type: {questionType}",                                   │
│      "",                                                       │
│      "{studentContext || }",                                   │
│      "Generate question..."                                    │
│    ]                                                           │
│  }                                                             │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
         ┌───────────────────────┐
         │  aiService.buildPrompt │
         │                       │
         │  1. Load template     │
         │  2. Validate vars     │
         │  3. Apply defaults    │
         │  4. Replace {vars}    │
         └───────────┬───────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────────────────┐
│                    FINAL PROMPT TEXT                           │
├────────────────────────────────────────────────────────────────┤
│  === DIFFICULTY SCALE ===                                      │
│  Difficulty: 25/60                                             │
│  Grade: 5                                                      │
│                                                                │
│  === REQUIREMENTS ===                                          │
│  Domain: JavaScript                                            │
│  Topics: closures, scope                                       │
│  Type: multiple-choice                                         │
│                                                                │
│  === STUDENT CONTEXT ===                                       │
│  {                                                             │
│    "weakAreas": ["nested functions"]                           │
│  }                                                             │
│                                                                │
│  Generate question...                                          │
└────────────────────┬───────────────────────────────────────────┘
                     │
                     ▼
              ┌──────────────┐
              │   AI Model   │
              └──────────────┘
```

## Thinking Profiling Flow

```
┌────────────────────────────────────────────────────────────────┐
│                   THINKING PROFILING FLOW                      │
└────────────────────────────────────────────────────────────────┘

    User Input                     Process                    Output
    ──────────                     ───────                    ──────

┌──────────────┐               ┌──────────────┐          ┌──────────────┐
│ assessmentType│──────────────▶│   Validate   │─────────▶│   scenario   │
│ = 'thinking-  │               │   requires   │          │   Archetype  │
│  profiling'   │               │   archetype  │          │   ID present │
└──────────────┘               └──────────────┘          └──────────────┘
                                       │
┌──────────────┐                      │
│scenarioArchetype│                   │
│  = 'AMBIGUOUS  │                    │
│  _REQUIREMENTS'│                    │
└───────┬────────┘                    │
        │                             ▼
        │                    ┌──────────────────┐
        └───────────────────▶│ Load Archetype   │
                            │ from config      │
                            └────────┬─────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │ Archetype Data:  │
                            │ - id             │
                            │ - category       │
                            │ - intent {       │
                            │   primary: [...] │
                            │   secondary:[...] │
                            │ }                │
                            │ - scenarioBias   │
                            │ - failureModes   │
                            └────────┬─────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │ Build Prompt     │
                            │ (thinking_       │
                            │  profiling.json) │
                            │                  │
                            │ Inject:          │
                            │ - archetype data │
                            │ - techniques     │
                            │ - biases         │
                            │ - failure modes  │
                            └────────┬─────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │  AI Generation   │
                            │                  │
                            │ Generate:        │
                            │ - Ambiguous prob │
                            │ - Hidden const.  │
                            │ - Conversation   │
                            │   starters       │
                            │ - Evaluation     │
                            │   guidance       │
                            └────────┬─────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │ Scenario Output  │
                            │                  │
                            │ {                │
                            │  problemState:   │
                            │    "ambiguous"   │
                            │  hiddenConst: [] │
                            │  conversationSt.:│
                            │  evaluationGuid.:│
                            │    technique     │
                            │    Observables   │
                            │  sampleApproaches│
                            │ }                │
                            └──────────────────┘
```

## Context Injection Pattern

```
┌────────────────────────────────────────────────────────────────┐
│                    CONTEXT ABSTRACTION                         │
└────────────────────────────────────────────────────────────────┘

       Service Call                 Context Objects
       ────────────                 ───────────────

  generateProblem({
    ...                    ┌─────────────────────────┐
    studentContext: { ────▶│  STUDENT CONTEXT        │
      cognitiveProfile,    │  - Performance history  │
      weakAreas,           │  - Weak areas           │
      learningStyle        │  - Learning style       │
    },                     │  - Cognitive profile    │
                          │  - Recent patterns      │
    topicContext: { ─────▶└─────────────────────────┘
      prerequisites,
      objectives,          ┌─────────────────────────┐
      recentCoverage       │  TOPIC CONTEXT          │
    },                     │  - Prerequisites        │
                          │  - Learning objectives  │
    cohortContext: { ────▶│  - Recent coverage      │
      classAverage,        └─────────────────────────┘
      commonMistakes,
      patterns             ┌─────────────────────────┐
    },                     │  COHORT CONTEXT         │
                          │  - Class average        │
    assessmentContext: {─▶│  - Common mistakes      │
      sessionGoal,         │  - Common patterns      │
      totalQuestions,      │  - Average maturity     │
      focusAreas           └─────────────────────────┘
    }
  })                       ┌─────────────────────────┐
                          │  ASSESSMENT CONTEXT     │
                          │  - Session goal         │
                          │  - Total questions      │
                          │  - Current position     │
                          │  - Focus areas          │
                          │  - Previous scenarios   │
                          └─────────────────────────┘

                                     │
                                     ▼
                          ┌────────────────────┐
                          │ Serialized as JSON │
                          │ in prompt template │
                          └────────────────────┘
```

## Batch Generation Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    BATCH GENERATION                            │
└────────────────────────────────────────────────────────────────┘

  generateBatch({
    count: 5,
    baseParams: { domain, assessmentType, createdBy },
    variations: [
      { topics: [...], difficultyLevel: 15, questionType: 'MCQ' },
      { topics: [...], difficultyLevel: 25, questionType: 'code' },
      { topics: [...], difficultyLevel: 35, questionType: 'debug' }
    ],
    parallel: false
  })
         │
         ▼
  ┌─────────────────┐
  │ Sequential Mode │ (parallel: false)
  └─────────────────┘
         │
         ├──▶ generateProblem(baseParams + variations[0])
         │    └─ Question 1
         │
         ├──▶ generateProblem(baseParams + variations[1])
         │    └─ Question 2
         │
         ├──▶ generateProblem(baseParams + variations[2])
         │    └─ Question 3
         │
         └──▶ Return [Question 1, Question 2, Question 3]


  ┌─────────────────┐
  │  Parallel Mode  │ (parallel: true)
  └─────────────────┘
         │
         ├──▶ Promise.allSettled([
         │      generateProblem(params1),
         │      generateProblem(params2),
         │      generateProblem(params3)
         │    ])
         │
         └──▶ Return successful results
              (filter out failures)
```

## Error Handling Flow

```
┌────────────────────────────────────────────────────────────────┐
│                     ERROR HANDLING                             │
└────────────────────────────────────────────────────────────────┘

  generateProblem(params)
         │
         ├─▶ validateParams()
         │   └─ throw "Parameter validation failed: <details>"
         │
         ├─▶ deriveGrade()
         │   └─ throw "Invalid difficulty level"
         │
         ├─▶ loadScenarioArchetype()
         │   └─ throw "Scenario archetype not found: <id>"
         │
         ├─▶ buildPrompt()
         │   └─ throw "Prompt template not found: <name>"
         │
         ├─▶ callAI()
         │   ├─ Retry 3 times if failure
         │   └─ throw "AI generation failed: <reason>"
         │
         ├─▶ validateAIOutput()
         │   └─ throw "AI response validation failed: <details>"
         │
         └─▶ saveProblem()
             └─ throw "Failed to save problem: <reason>"

  All errors are logged and thrown with descriptive messages
```

---

These diagrams provide visual representation of:
1. Overall system architecture and layers
2. Complete data flow from input to output
3. Prompt template processing mechanism
4. Thinking profiling specific flow
5. Context injection pattern
6. Batch generation modes
7. Error handling strategy

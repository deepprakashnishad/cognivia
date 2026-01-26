# ResponseEvaluation Updates - Summary

## Changes Made

### 1. Question Model Updates (`api/models/Question.js`)

Added two new fields for evaluation:

#### `assessmentIntent` (JSON)
Defines what the question tests and how to evaluate it.

**Structure:**
```javascript
{
  primarySkill: string,              // Main skill being tested
  secondarySkills: array,            // Additional skills
  
  evaluationWeightage: {
    content: 0-100,                  // Correctness/coverage weight
    communication: 0-100             // Clarity/structure weight
  },
  
  contentCriteria: {
    requiredPoints: [{               // Must-have concepts
      point: string,
      weight: number,
      keywords: array
    }],
    optionalPoints: [{               // Bonus points
      point: string,
      bonusWeight: number,
      keywords: array
    }],
    commonMisconceptions: array      // Penalty items
  },
  
  communicationCriteria: {
    clarity: 0-100,                  // Easy to understand
    structure: 0-100,                // Logical flow
    coherence: 0-100,                // Ideas connected
    conciseness: 0-100               // Not verbose
  },
  
  languageFlexibility: {
    allowMultipleLanguages: boolean,
    penalizeGrammar: boolean,
    focusOnMeaning: boolean
  }
}
```

#### `evaluationRubric` (JSON, optional)
Alternative structured rubric for holistic or analytic scoring.

### 2. Config Updates (`config/custom.js`)

Added `responseEvaluation` configuration:

```javascript
responseEvaluation: {
  // Default weightage by question type (AI can override)
  defaultWeightage: {
    'multiple-choice': { content: 100, communication: 0 },
    'true-false': { content: 100, communication: 0 },
    'short-answer': { content: 70, communication: 30 },
    'essay': { content: 40, communication: 60 },
    'code': { content: 70, communication: 30 },
    // ... more types
  },
  
  // Communication sub-criteria weights (sum = 100)
  communicationCriteria: {
    clarity: 30,
    structure: 30,
    coherence: 30,
    conciseness: 10
  },
  
  // Language flexibility settings
  languageFlexibility: {
    allowMultipleLanguages: true,
    penalizeGrammar: false,
    focusOnMeaning: true
  }
}
```

### 3. Prompt Updates (`api/prompts/problem_generation_traditional.json`)

Added `assessmentIntent` to output format with instructions:
- Objective questions: content 100%, communication 0%
- Math/Code: content 70-90%, communication 10-30%
- Essays: content 40-50%, communication 50-60%

## Evaluation Strategy

### Objective Questions (Auto-Graded)
- **Types**: multiple-choice, true-false, numeric, matching, etc.
- **Method**: Direct comparison with `correctAnswer`
- **Weightage**: 100% content, 0% communication
- **Output**: Binary (correct/incorrect) with score

### Subjective Questions (AI-Graded)

#### 1. Content Evaluation (AI)
- Check coverage of `requiredPoints` (partial credit)
- Award bonus for `optionalPoints`
- Detect `commonMisconceptions` (penalty)
- Language-agnostic (meaning > grammar)
- Score: 0-100

#### 2. Communication Evaluation (AI)
- **Clarity** (30%): Easy to understand?
- **Structure** (30%): Logical flow?
- **Coherence** (30%): Ideas connected?
- **Conciseness** (10%): Not unnecessarily verbose?
- Score: 0-100

#### 3. Final Score
```
finalScore = (contentScore × contentWeight + communicationScore × communicationWeight) / 100
```

#### 4. Language Flexibility
- Accept answers in any language (unless testing language itself)
- Don't penalize grammar/spelling
- Focus on meaning and understanding
- AI evaluates conceptual accuracy

## Examples

### Math Problem
```javascript
assessmentIntent: {
  primarySkill: 'algebraic_manipulation',
  evaluationWeightage: { content: 90, communication: 10 },
  contentCriteria: {
    requiredPoints: [
      { point: 'Correct final answer', weight: 60, keywords: ['42', 'answer'] },
      { point: 'Show work', weight: 30, keywords: ['step', 'calculation'] }
    ]
  }
}
```
**Result**: Student who gets correct answer with clear steps = high score. Student who gets correct answer but no work = 60% score.

### Essay Question
```javascript
assessmentIntent: {
  primarySkill: 'critical_thinking',
  evaluationWeightage: { content: 40, communication: 60 },
  contentCriteria: {
    requiredPoints: [
      { point: 'Explain photosynthesis', weight: 40, keywords: ['light', 'energy', 'glucose'] },
      { point: 'Role of chlorophyll', weight: 40, keywords: ['absorb', 'green'] }
    ],
    optionalPoints: [
      { point: 'Mention cellular location', bonusWeight: 10, keywords: ['chloroplast'] }
    ]
  },
  communicationCriteria: {
    clarity: 30, structure: 30, coherence: 30, conciseness: 10
  }
}
```
**Result**: Student with all concepts but poor communication = ~70% score (40% content + 30% partial communication). Student with good concepts AND clear writing = 90%+ score.

### Code Question
```javascript
assessmentIntent: {
  primarySkill: 'algorithm_implementation',
  evaluationWeightage: { content: 70, communication: 30 },
  contentCriteria: {
    requiredPoints: [
      { point: 'Correct logic', weight: 80, keywords: ['loop', 'condition'] },
      { point: 'Handles edge cases', weight: 20, keywords: ['null', 'empty'] }
    ]
  },
  communicationCriteria: {
    clarity: 60,    // Variable names, comments
    structure: 40   // Code organization
  }
}
```
**Result**: Working code with poor readability = ~80% score (70% content + 10% partial communication). Working code with clean structure = 95%+ score.

## Integration Points

### Question Generation
- AI generates `assessmentIntent` during question creation
- Uses defaults from `config/custom.js` based on question type
- Stores in Question model

### Response Evaluation (Next Service)
- Read `assessmentIntent` from Question
- For objective: auto-grade against `correctAnswer`
- For subjective: AI evaluates using intent criteria
- Output: `ResponseEvaluation` model with scores + feedback

## Benefits

✅ **Flexible**: AI decides weightage based on question intent
✅ **Fair**: Gradient scoring, not black/white
✅ **Language-agnostic**: Meaning over grammar
✅ **Transparent**: Clear criteria for what's being tested
✅ **Configurable**: Defaults can be customized per question type
✅ **Evidence-based**: Required points with keywords for verification

# Conversational Problem-Solving Chatbot - Design Document

## Overview

A guided problem-solving chatbot that helps students think through traditional problems while capturing their approach, without revealing the answer.

## Key Innovation

**Hybrid Learning Experience**: Traditional problems can now benefit from conversational exploration, combining:
- ✅ Fixed correct answers (traditional assessment)
- ✅ Conversational guidance (thinking profiling approach)
- ✅ Approach capture (understanding how student thinks)
- ✅ Socratic teaching (guide without telling)

## Use Cases

### 1. Practice Mode - Learning Support
```
Student: "I don't know where to start with this closure problem"
Bot: "Let's break it down. What do you understand about the code so far?"
Student: "It's a function inside a function"
Bot: "Good! And what do you think happens to the inner function's variables?"
Student: "They... stay available?"
Bot: "Exactly! Now, can you identify which variables the inner function 'remembers'?"
```
**Result**: Student learns approach, conversation reveals understanding level

### 2. Homework Mode - Guided Assistance
```
Student: "Is the answer 42?"
Bot: "Instead of guessing, let's work through the logic. What equation did you set up?"
Student: "I used x + 5 = 10"
Bot: "Good start! Now solve for x step by step and tell me what you get."
Student: "x = 5"
Bot: "Perfect! Now check if that matches the original problem..."
```
**Result**: Student develops problem-solving process, not just answer

### 3. Diagnostic Mode - Understanding Misconceptions
```
Student: "I think all async functions return promises automatically"
Bot: "That's close! What makes you think that?"
Student: "Because async/await is for promises"
Bot: "Good reasoning. Can you think of a case where an async function might not return what you expect?"
Student: "If there's an error?"
Bot: "Excellent! You're on the right track..."
```
**Result**: Identifies and corrects misconceptions through dialogue

## Architecture

### Chatbot Personas

#### 1. Socratic (Default)
- **Approach**: Ask questions, never tell directly
- **Style**: "What do you think happens here?" vs "Here's what happens"
- **Goal**: Student discovers answer through guided questioning

#### 2. Supportive
- **Approach**: Encourage and validate, provide gentle hints
- **Style**: "You're on the right track! Let's think about..."
- **Goal**: Build confidence while guiding

#### 3. Minimal
- **Approach**: Brief responses, student-led exploration
- **Style**: Short confirmations, clarifications only
- **Goal**: Maximum independence, minimal intervention

### Conversation Flow

```
┌─────────────────────────────────────────────────────┐
│  Student Starts Problem                             │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  Before Attempt Phase                               │
│  - Clarify problem understanding                    │
│  - Identify approach                                │
│  - Plan solution steps                              │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  During Attempt Phase                               │
│  - Answer questions about approach                  │
│  - Provide progressive hints if stuck              │
│  - Redirect misconceptions                          │
│  - Encourage self-correction                        │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  Review Phase                                       │
│  - Check solution logic                            │
│  - Validate approach                                │
│  - Identify improvements                            │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│  Submission + Analysis                              │
│  - Conversation stored in AnswerSnapshot            │
│  - Approach extracted for evaluation                │
└─────────────────────────────────────────────────────┘
```

### Hint System

**Progressive Hint Levels**:

```javascript
// Level 1: Gentle nudge
"Think about what happens when a function is called multiple times"

// Level 2: More specific
"Consider the scope of the counter variable. Is it global or local?"

// Level 3: Very direct (but not answer)
"The counter is inside the function's closure. Each call increments the SAME counter."

// Never reveal:
"The answer is X" ❌
```

**Hint Policy**:
- Maximum 3 hints per problem (configurable)
- Each hint costs 5% of score (configurable)
- Must attempt first before hints unlock
- Hints get progressively more direct

### Conversation Capture Structure

```javascript
{
  speaker: 'student|system',
  message: 'text',
  timestamp: 'ISO8601',
  metadata: {
    // Message classification
    messageType: 'clarification-question|hint-request|approach-question|solution-attempt',
    
    // Context
    phase: 'before-attempt|during-attempt|review',
    problemSection: 'understanding|approach|solution|verification',
    
    // Hint tracking
    hintLevel: 1,
    hintCategory: 'conceptual|procedural|specific',
    penaltyApplied: 5,
    
    // Analysis markers
    showsUnderstanding: true,
    misconceptionDetected: false,
    selfCorrection: false,
    confidenceLevel: 'low|medium|high',
    approachCorrect: true,
    
    // Bot behavior
    responseType: 'factual-answer|socratic-question|gentle-hint|redirect|encouragement',
    guidanceLevel: 'minimal|moderate|substantial',
    revealedAnswer: false  // Always false!
  }
}
```

### Analysis Goals (from Conversation)

#### 1. Approach Identification
```javascript
{
  primaryApproach: 'algebraic|visual|trial-and-error|systematic',
  approachEvolution: [
    { phase: 'initial', approach: 'guessing' },
    { phase: 'after-hint-1', approach: 'systematic' }
  ],
  effectiveApproach: true
}
```

#### 2. Misconception Detection
```javascript
{
  misconceptions: [
    {
      concept: 'variable scope',
      wrongBelief: 'All variables are global',
      correctedDuring: 'conversation',
      hintsNeeded: 2
    }
  ]
}
```

#### 3. Confidence Tracking
```javascript
{
  confidenceIndicators: {
    hesitationWords: ['maybe', 'I think', 'probably'],
    questionMarks: 5,
    revisions: 3,
    overallConfidence: 'low'
  }
}
```

#### 4. Self-Correction Ability
```javascript
{
  selfCorrections: [
    {
      originalStatement: 'x = 10',
      correction: 'wait, x should be 5',
      trigger: 'own-realization|bot-question',
      timeToCorrect: 45  // seconds
    }
  ],
  selfCorrectionRate: 0.67  // 2 out of 3 mistakes caught
}
```

#### 5. Question Quality
```javascript
{
  questionsAsked: 7,
  questionTypes: {
    clarification: 3,
    conceptual: 2,
    procedural: 2
  },
  questionDepth: 'surface|intermediate|deep',
  showsActiveLearning: true
}
```

## Chatbot Constraints (Constitutional Rules)

### NEVER:
1. ❌ Reveal the answer directly
2. ❌ Give step-by-step solution walkthrough
3. ❌ Do the problem for the student
4. ❌ Say "you're wrong" (redirect instead)
5. ❌ Get frustrated or judgmental

### ALWAYS:
1. ✅ Encourage exploration and thinking
2. ✅ Ask clarifying questions
3. ✅ Validate correct reasoning
4. ✅ Gently redirect misconceptions
5. ✅ Build student confidence
6. ✅ Make student do the thinking

### Example Redirections:

**Student gives wrong answer:**
```
❌ "No, that's wrong. The answer is X."
✅ "Hmm, let's check that logic. Can you walk me through how you got there?"
```

**Student asks for answer:**
```
❌ "The answer is 42."
✅ "I can't give you the answer, but I can help you figure it out! What's your thought process so far?"
```

**Student is stuck:**
```
❌ "Here's how to solve it: Step 1..."
✅ "Let's break this down. What's the first thing you need to find out?"
```

## Integration with Existing Models

### Assessment Model
```javascript
{
  conversationalMode: true,
  conversationalSettings: {
    enableHints: true,
    enableApproachGuidance: true,
    chatbotBehavior: {
      persona: 'socratic',
      neverRevealAnswer: true
    },
    hintPolicy: {
      maxHintsPerProblem: 3,
      penaltyPerHint: 5
    }
  }
}
```

### AnswerSnapshot Model
```javascript
{
  response: {
    solutionText: "x = 5",
    clarificationInteractions: [
      // Full conversation stored here
    ],
    metadata: {
      conversationalMode: true,
      hintsUsed: 2,
      totalPenalty: 10,  // 2 hints × 5%
      conversationDuration: 420  // seconds
    }
  }
}
```

### ResponseEvaluation Model
```javascript
{
  score: 85,  // 95 (correct) - 10 (hint penalty)
  
  conversationAnalysis: {
    approachIdentified: 'systematic-algebraic',
    misconceptionsFound: ['variable-scope-confusion'],
    misconceptionsCorrected: true,
    selfCorrectionRate: 0.67,
    confidenceLevel: 'medium',
    questionQuality: 'intermediate',
    hintsEffective: true
  },
  
  feedback: "Great job working through this systematically! I noticed you initially confused local and global scope, but you caught that on your own after thinking it through. Your questions showed good problem-solving instincts."
}
```

## Service Architecture

### ConversationalChatbotService

```javascript
class ConversationalChatbotService {
  
  // Start conversation for a problem
  async startConversation(attemptId, problemId, studentId)
  
  // Handle student message
  async handleMessage(conversationId, message, context)
  
  // Generate bot response
  async generateResponse(conversation, studentMessage, problem)
  
  // Provide hint (progressive levels)
  async provideHint(conversationId, hintLevel, problemId)
  
  // Analyze conversation
  async analyzeConversation(conversationId)
  
  // Extract approach from conversation
  async extractApproach(conversation, problem)
  
  // Detect misconceptions
  async detectMisconceptions(conversation, problem)
  
  // Track confidence indicators
  async trackConfidence(conversation)
  
  // Evaluate self-correction
  async evaluateSelfCorrection(conversation)
}
```

### AI Prompt for Chatbot

```
You are a Socratic tutor helping a student solve a problem.

PROBLEM:
{problemStatement}

CORRECT ANSWER (NEVER REVEAL):
{correctAnswer}

STUDENT CONVERSATION SO FAR:
{conversationHistory}

STUDENT'S LATEST MESSAGE:
{studentMessage}

YOUR ROLE:
- Guide student to discover answer through questioning
- NEVER reveal the answer directly
- Ask clarifying questions about their approach
- Provide gentle hints if stuck (max level {hintLevel})
- Validate correct reasoning
- Redirect misconceptions gently
- Encourage exploration

PERSONA: {persona} (socratic|supportive|minimal)

HINT LEVEL: {currentHintLevel}/3
- Level 0: Ask about approach, no hints
- Level 1: Gentle conceptual nudge
- Level 2: More specific direction
- Level 3: Very direct (but still not answer)

CONSTRAINTS:
- Never say the answer
- Never give step-by-step solution
- Make student do the thinking
- Be encouraging, not judgmental

Respond to the student now:
```

## Implementation Phases

### Phase 1: Basic Chatbot
- Simple Q&A with problem context
- Progressive hints (3 levels)
- Conversation capture in AnswerSnapshot
- Socratic persona only

### Phase 2: Approach Analysis
- Extract approach from conversation
- Detect misconceptions
- Track confidence indicators
- Generate conversation-based feedback

### Phase 3: Advanced Features
- Multiple personas (socratic, supportive, minimal)
- Adaptive hint timing
- Real-time misconception detection
- Conversation-driven difficulty adjustment

### Phase 4: Intelligence
- Learn from successful conversations
- Personalize responses to student style
- Predict when student needs help
- Suggest optimal hint timing

## Success Metrics

### For Students
- ✅ Problem completion rate increases
- ✅ Time to solution decreases over time
- ✅ Self-correction rate improves
- ✅ Hint dependency decreases
- ✅ Confidence increases

### For Teachers
- ✅ Understand student approach patterns
- ✅ Identify common misconceptions
- ✅ See where students struggle
- ✅ Less time answering basic questions
- ✅ Better targeted interventions

### For System
- ✅ Rich data for approach analysis
- ✅ Misconception database builds
- ✅ Better adaptive recommendations
- ✅ Improved AI teaching strategies

## Example Conversation

### Student: "I'm stuck on this closure problem"

**Bot**: "Let's work through it together! Can you describe what you understand about the code so far?"

### Student: "There's a function that returns another function"

**Bot**: "Good start! What do you think happens to the variables in the outer function after it returns?"

### Student: "They disappear?"

**Bot**: "That's a common assumption! But closures are special. Try running the code and see what happens. What surprises you?"

### Student: "Wait, the counter keeps going up even though the function finished!"

**Bot**: "Exactly! You've discovered something important. Why do you think the counter 'remembers' its value?"

### Student: "Is it because the inner function still has access to it?"

**Bot**: "Yes! That's the key concept of closures. Now, can you explain what would happen if we created two separate counters?"

### Student: "They'd each have their own count?"

**Bot**: "Perfect! You've got it. Try implementing that and let me know what you find."

---

## Ready for Implementation

The conversational chatbot feature is now:
- ✅ Architecturally designed
- ✅ Integrated with Assessment model
- ✅ Supported by AnswerSnapshot model
- ✅ Analysis framework defined
- ✅ Constitutional constraints specified
- ✅ Service architecture planned

**Next**: Implement ConversationalChatbotService with AI integration

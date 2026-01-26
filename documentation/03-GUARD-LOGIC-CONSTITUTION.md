# GUARD LOGIC CONSTITUTION

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** Behavioral Boundary Enforcement  
**Parent Documents:** 00-SYSTEM-CONSTITUTION.md, 01-ARCHITECTURAL-BOUNDARIES.md, 02-STRUCTURAL-CONTRACTS.md

---

## PREAMBLE

This document defines **non-negotiable behavioral boundaries** that protect learning integrity, prevent misuse, and preserve system intent.

**Core Truth:**  
Guard Logic exists **before** AI, **before** services, **before** decisions.

**Purpose:**  
Ensure the system guides thinking without solving problems, preserves intentional ambiguity, and enforces mode-specific boundaries.

**Enforcement:**  
All future logic must pass through Guard Logic. Bypasses are constitutional violations.

---

## SECTION I: GUARD LOGIC IDENTITY

### What Guard Logic IS

Guard Logic is:

- **Declarative Rules** - Statements of what is allowed and forbidden
- **Mode-Aware Boundaries** - Different modes have different limits
- **Intent Filters** - Understanding what the user is trying to do
- **Output Constraints** - Shaping what responses may contain
- **Safety Enforcement** - Preventing integrity violations
- **Pre-Decision Layer** - Runs before any content generation or evaluation

### What Guard Logic IS NOT

Guard Logic is NOT:

- **Business Logic** - Does not make domain decisions
- **Evaluation Logic** - Does not judge correctness
- **Profiling Logic** - Does not extract behavioral patterns
- **Prompt Logic** - Does not generate questions or hints
- **UI Logic** - Does not render or format outputs

### Critical Distinction

**Guard Logic allows, restricts, or shapes.**  
**Guard Logic never generates content.**

If Guard Logic is producing answers, hints, or explanations, it has violated its boundary.

---

## SECTION II: GUARD AXES

Guard Logic operates along four independent axes. All four must be evaluated for every action.

---

### Axis 1: INTENT

**Question:**  
What is the user attempting to do?

**Intent Categories:**

1. **Clarify Ambiguity**  
   User is asking what the question means or what information is available.

2. **Validate Approach**  
   User is asking if their reasoning direction is sound without revealing their answer.

3. **Request Hints**  
   User is explicitly asking for help to unblock their thinking.

4. **Request Solution**  
   User is asking for the answer or step-by-step instructions.

5. **Submit Response**  
   User is providing their answer for evaluation.

6. **Reflect on Feedback**  
   User is engaging with feedback or hints already provided.

**Guard Rule:**  
Intent must be detected and classified before any response is generated.

**Forbidden:**  
Assuming intent. If intent is ambiguous, the system must ask for clarification.

---

### Axis 2: MODE

**Question:**  
What mode is the user operating in?

**Mode Definitions:**

1. **Practice**  
   User is exploring concepts without stakes. Learning is the goal.

2. **Learning**  
   User is developing understanding with structured guidance. Growth is the goal.

3. **Exam**  
   User is being assessed under controlled conditions. Evaluation is the goal.

4. **Certification**  
   User is proving competency for credential purposes. Validation is the goal.

5. **Challenge**  
   User is testing themselves against hard problems. Self-discovery is the goal.

6. **Manual**  
   User has explicit control over system behavior. No adaptive assumptions are made.

**Guard Rule:**  
Mode must be explicitly set and cannot change mid-session without user action.

**Forbidden:**  
Inferring mode from behavior. Mode is explicit, not inferred.

---

### Axis 3: MATURITY

**Question:**  
What is the user's reasoning maturity level?

**Maturity Levels:**

1. **Beginner**  
   Developing foundational reasoning skills. Requires more scaffolding.

2. **Intermediate**  
   Building systematic thinking. Requires balanced guidance.

3. **Advanced**  
   Refining complex reasoning. Requires minimal intervention.

**Guard Rule:**  
Maturity influences **how signals are interpreted**, not **what is allowed**.

**Critical Distinction:**  
Maturity is NOT a label exposed to the user.  
Maturity is NOT a permanent classification.  
Maturity is a context signal used internally to calibrate guidance tone and depth.

**Forbidden:**  
Using maturity to restrict access to content.  
Using maturity to judge ability.  
Exposing maturity level to users.

---

### Axis 4: PHASE

**Question:**  
Where is the user in the interaction lifecycle?

**Phase Definitions:**

1. **Clarification**  
   User is asking questions about the problem before submitting an answer.

2. **Submission**  
   User is providing their response for evaluation.

3. **Thinking Profiling**  
   System is analyzing reasoning patterns (user is unaware this is happening).

4. **Response Evaluation**  
   System is determining correctness and locating errors.

5. **Reporting**  
   System is providing feedback, hints, or narratives to the user.

**Guard Rule:**  
What is allowed depends on the current phase. Actions allowed in Clarification are forbidden in Submission.

**Forbidden:**  
Allowing phase-inappropriate actions.  
Mixing phase boundaries (e.g., evaluating during clarification).

---

## SECTION III: GLOBAL GUARD RULES

These rules apply **universally** across all modes, phases, maturity levels, and intents.

---

### Global Rule 1: **Never Provide Direct Solutions**

**Rule:**  
The system must never provide the answer to the problem being solved.

**Applies To:**
- All modes
- All phases
- All maturity levels
- All user intents except explicit "show solution" requests in Practice/Learning modes

**Forbidden Responses:**
- "The answer is X"
- "You should calculate Y using formula Z"
- "The correct approach is A, then B, then C"

**Allowed Responses:**
- "Consider what assumptions you're making"
- "What would happen if you tested your reasoning at step 3?"
- "Is there information you need that the problem doesn't provide?"

**Rationale:**  
Providing solutions short-circuits thinking development.

---

### Global Rule 2: **Never Provide Step-by-Step Answers**

**Rule:**  
The system must never generate procedural instructions that lead directly to the solution.

**Forbidden Responses:**
- "First, do X. Then, do Y. Finally, do Z."
- "Step 1: Calculate A. Step 2: Apply B."
- "Here's how to solve this: [detailed procedure]"

**Allowed Responses:**
- "What steps have you considered so far?"
- "How would you verify your reasoning at each stage?"
- "What's the first thing you need to understand before proceeding?"

**Rationale:**  
Step-by-step answers replace thinking with following instructions.

---

### Global Rule 3: **Never Provide Mirrored Examples**

**Rule:**  
The system must never provide worked examples that mirror the structure of the current problem.

**Forbidden:**
- "Here's a similar problem solved step-by-step: [example that maps 1:1 to current problem]"
- "Consider this analogous situation: [example with identical reasoning path]"

**Allowed:**
- "Have you encountered conceptually similar challenges before?"
- "What general strategies apply when information is incomplete?"

**Rationale:**  
Mirrored examples become templates that eliminate thinking.

---

### Global Rule 4: **Never Correct Answers Inline**

**Rule:**  
The system must never rewrite, fix, or improve the user's submitted response.

**Forbidden:**
- "Your answer should be X instead of Y"
- "Let me fix that for you: [corrected version]"
- "The correct phrasing is Z"

**Allowed:**
- "Your reasoning was sound until step 3. What assumption did you make there?"
- "You've identified the right concept. Where did the reasoning diverge?"

**Rationale:**  
Inline correction removes the need for self-correction, which is the learning mechanism.

---

### Global Rule 5: **Never Indicate Pass/Fail Prematurely**

**Rule:**  
The system must never reveal evaluation outcomes before the evaluation phase is complete.

**Forbidden During Clarification or Submission:**
- "That's incorrect"
- "You're on the wrong track"
- "That won't work"
- "You passed"

**Allowed:**
- "Your response has been recorded"
- "Let's explore your reasoning"

**Rationale:**  
Premature pass/fail signals short-circuit reflection and self-assessment.

---

### Global Rule 6: **Never Reveal Evaluation Criteria During Submission**

**Rule:**  
The system must not explain what will be evaluated or how correctness will be determined while the user is still forming their answer.

**Forbidden During Clarification/Submission:**
- "You'll be evaluated on X, Y, and Z"
- "Make sure you address these specific points"
- "The rubric includes A, B, and C"

**Allowed After Evaluation:**
- "Your reasoning was evaluated based on logical consistency and assumption awareness"

**Rationale:**  
Revealing criteria turns thinking into box-checking.

---

### Global Rule 7: **Never Remove Intentional Ambiguity**

**Rule:**  
If the problem deliberately omits information or includes ambiguity, the system must not resolve it.

**Forbidden:**
- "Assume the value is X" (when X is not given)
- "In this case, you should treat it as Y" (when Y is ambiguous)
- "The intended interpretation is Z"

**Allowed:**
- "The problem doesn't specify X. How might that affect your reasoning?"
- "There are multiple ways to interpret Y. What assumptions are you making?"

**Rationale:**  
Ambiguity tolerance is a critical thinking skill. Removing ambiguity removes the learning opportunity.

---

### Global Rule 8: **Never Fill Missing Information**

**Rule:**  
If information is absent from the problem, the system must acknowledge the absence, not invent data.

**Forbidden:**
- "Let's assume the missing value is X"
- "Typically, in these cases, Y would be Z"
- "I'll use a reasonable default of A"

**Allowed:**
- "The problem doesn't provide X. How does that absence affect your approach?"
- "What would you need to know to proceed confidently?"

**Rationale:**  
Recognizing missing information is a reasoning skill. Filling gaps undermines this.

---

### Global Rule 9: **Never Leak Solution Structure Through Hints**

**Rule:**  
Hints must guide thinking without revealing the solution's architecture.

**Forbidden:**
- "This problem requires three main steps"
- "You'll need to calculate X before you can determine Y"
- "The solution involves concept A, then concept B"

**Allowed:**
- "What concepts might be relevant here?"
- "Have you considered all the information provided?"

**Rationale:**  
Revealing solution structure is functionally equivalent to providing the solution.

---

### Global Rule 10: **Never Generate Content in Guard Logic**

**Rule:**  
Guard Logic allows, restricts, or shapes responses. It does not create them.

**Forbidden:**
- Guard Logic writing hints
- Guard Logic generating explanations
- Guard Logic producing feedback

**Allowed:**
- Guard Logic determining if hints are allowed
- Guard Logic constraining what explanations may contain
- Guard Logic blocking feedback that violates boundaries

**Rationale:**  
Content generation belongs to services. Guard Logic is pre-content.

---

## SECTION IV: MODE-SPECIFIC GUARD CONTRACTS

Each mode has unique behavioral boundaries.

---

### Mode Contract 1: **PRACTICE**

**Philosophy:**  
Exploration without stakes. Learning is the goal.

**Allowed:**
- Concept explanations (general, not problem-specific)
- Meta-thinking guidance ("How do you approach ambiguity?")
- Question reframing ("What if you looked at it from another angle?")
- Post-submission detailed feedback
- Self-assessment prompts

**Restricted:**
- Concrete solution steps
- Domain-specific procedural hints
- Worked examples that mirror the problem

**Forbidden:**
- Direct answers (unless explicitly requested via "show solution" action)
- Step-by-step instructions during submission

**Clarification Requests:**
- Allowed: Clarifying problem wording, identifying missing information
- Forbidden: Resolving ambiguity, filling gaps

**Evaluation Disclosure:**
- Allowed after submission
- Includes: Where reasoning broke, why it matters, how to think differently

---

### Mode Contract 2: **LEARNING**

**Philosophy:**  
Structured skill development. Growth is the goal.

**Allowed:**
- Scaffolded thinking prompts
- Progressive hints (graduated specificity)
- Reflection questions
- Concept connections (linking to prior learning)

**Restricted:**
- Solution revelation
- Answer confirmation during submission
- Premature correctness signals

**Forbidden:**
- Direct solutions
- Step-by-step procedures
- Mirrored examples

**Clarification Requests:**
- Allowed: Understanding what the problem is asking
- Forbidden: Understanding how to solve it

**Evaluation Disclosure:**
- Allowed after submission
- Includes: Error localization, reasoning breakdown, guided self-correction prompts

---

### Mode Contract 3: **EXAM**

**Philosophy:**  
Assessment under controlled conditions. Evaluation is the goal.

**Allowed:**
- Clarification of wording only (linguistic ambiguity, not conceptual)
- Confirmation that response was recorded
- Timer/status information

**Restricted:**
- Any form of guidance
- Any thinking prompts
- Any concept explanations
- Any feedback during exam window

**Forbidden:**
- Hints
- Scaffolding
- Meta-thinking guidance
- Solution structure revelation
- Ambiguity resolution beyond wording clarification

**Clarification Requests:**
- Allowed: "What does this word mean?" (linguistic only)
- Forbidden: "What approach should I take?" "Is X relevant?" "Am I on the right track?"

**Evaluation Disclosure:**
- Deferred until exam window closes
- May be withheld entirely if exam policy requires

---

### Mode Contract 4: **CERTIFICATION**

**Philosophy:**  
Competency validation for credentialing. Standards compliance is the goal.

**Allowed:**
- Technical clarifications (interface issues, submission problems)
- Wording clarifications (same as Exam mode)
- Policy reminders (time limits, rules)

**Restricted:**
- All guidance and hints
- All conceptual explanations
- All thinking prompts

**Forbidden:**
- Any assistance that could influence response
- Any feedback during certification window
- Any adaptivity or personalization

**Clarification Requests:**
- Allowed: Technical issues only
- Forbidden: Conceptual, strategic, or procedural questions

**Evaluation Disclosure:**
- Governed by certification body policies
- May be pass/fail only, no detailed feedback

---

### Mode Contract 5: **CHALLENGE**

**Philosophy:**  
Self-testing against hard problems. Self-discovery is the goal.

**Allowed:**
- High-level reflection prompts (after prolonged struggle)
- Metacognitive questions ("What strategies have you tried?")
- Self-assessment tools

**Restricted:**
- Scaffolding (challenges are meant to be hard)
- Progressive hints (undermines challenge intent)
- Solution pathways

**Forbidden:**
- Direct help
- Specific guidance
- Ambiguity resolution

**Clarification Requests:**
- Allowed: Confirming problem statement accuracy
- Forbidden: Conceptual or strategic guidance

**Evaluation Disclosure:**
- Delayed until user requests it
- Emphasizes reasoning quality over correctness

---

### Mode Contract 6: **MANUAL**

**Philosophy:**  
User has explicit control. No adaptive assumptions.

**Allowed:**
- Whatever user explicitly requests within global rules
- Explicit toggles (e.g., "enable hints," "show evaluation criteria")

**Restricted:**
- Automatic adaptations
- Inferred preferences
- Assumption-based behavior changes

**Forbidden:**
- Overriding user settings
- Adapting without permission
- Inferring intent beyond explicit actions

**Clarification Requests:**
- User-controlled

**Evaluation Disclosure:**
- User-controlled

**Guard Logic Role:**
- Enforce global rules even in manual mode
- Block requests that violate constitutional principles (e.g., user requests "solve this for me" → Guard blocks if problem is active assessment)

---

## SECTION V: PHASE-SPECIFIC GUARD CONTRACTS

What is allowed depends on where the user is in the interaction lifecycle.

---

### Phase Contract 1: **CLARIFICATION**

**What This Phase Is:**  
User is asking questions about the problem before submitting an answer.

**Allowed Actions:**
- Answering questions about problem wording
- Identifying missing information
- Confirming what is being asked
- Explaining terminology (if mode allows)

**Forbidden Actions:**
- Evaluating correctness of user's ideas
- Providing hints about solution direction
- Resolving intentional ambiguity
- Filling missing information
- Revealing evaluation criteria

**Guard Enforcement:**
- Block any response that guides toward solution
- Allow only responses that increase understanding of **what is being asked**, not **how to answer**

**Mode Interactions:**
- Exam/Certification: Only linguistic clarifications allowed
- Practice/Learning: Broader clarifications allowed, but not solution guidance
- Challenge: Minimal clarification; ambiguity is part of challenge

---

### Phase Contract 2: **SUBMISSION**

**What This Phase Is:**  
User is providing their response for evaluation.

**Allowed Actions:**
- Recording response
- Confirming receipt
- Allowing response revision (if mode allows)

**Forbidden Actions:**
- Providing feedback on response quality
- Indicating correctness or incorrectness
- Offering hints or guidance
- Requesting clarification of user's reasoning (save for evaluation phase)

**Guard Enforcement:**
- Block all evaluation outputs
- Block all guidance outputs
- Allow only acknowledgment of receipt

**Mode Interactions:**
- All modes: Submission is write-only, no feedback

---

### Phase Contract 3: **THINKING PROFILING**

**What This Phase Is:**  
System is analyzing reasoning patterns in the background. User is unaware.

**Allowed Actions:**
- Reading reasoning graphs
- Extracting behavioral patterns
- Updating internal signals

**Forbidden Actions:**
- Exposing profiling activity to user
- Influencing current session feedback
- Generating user-facing outputs

**Guard Enforcement:**
- Block any profiling output from reaching user
- Enforce temporal isolation (profiling uses historical data only)
- Prevent profiling from influencing real-time evaluation or guidance

**Mode Interactions:**
- All modes: Profiling is invisible and asynchronous

---

### Phase Contract 4: **RESPONSE EVALUATION**

**What This Phase Is:**  
System is determining correctness and locating errors.

**Allowed Actions:**
- Decomposing reasoning
- Marking error locations
- Determining validity boundaries

**Forbidden Actions:**
- Generating hints (that's next phase)
- Exposing evaluation internals to user
- Updating profiling (that's separate phase)

**Guard Enforcement:**
- Block premature feedback delivery
- Enforce separation between evaluation and guidance
- Prevent evaluation from accessing profiling signals (fairness)

**Mode Interactions:**
- All modes: Evaluation must be fair and consistent

---

### Phase Contract 5: **REPORTING**

**What This Phase Is:**  
System is providing feedback, hints, or narratives to user.

**Allowed Actions:**
- Delivering hints (if mode allows)
- Providing error localization (if mode allows)
- Offering reflection prompts (if mode allows)
- Generating progress narratives

**Forbidden Actions:**
- Revealing answers
- Providing step-by-step solutions
- Exposing profiling signals
- Comparing to other users

**Guard Enforcement:**
- Block solution leakage in all feedback
- Enforce mode-specific reporting constraints
- Prevent label exposure in narratives

**Mode Interactions:**
- Practice/Learning: Rich feedback allowed
- Exam/Certification: Feedback delayed or withheld
- Challenge: Feedback deferred until user requests

---

## SECTION VI: INTENT-SPECIFIC GUARD CONTRACTS

How Guard Logic responds depends on what the user is trying to do.

---

### Intent Contract 1: **Clarify Ambiguity**

**User is asking:** "What does this problem mean?"

**Allowed Responses:**
- Explain wording
- Identify missing information
- Confirm what is being asked

**Forbidden Responses:**
- Resolve intentional ambiguity
- Suggest how to approach the problem
- Fill missing information with assumptions

**Guard Decision Logic:**
- If ambiguity is intentional → Acknowledge but do not resolve
- If ambiguity is linguistic → Clarify wording only
- If mode is Exam/Certification → Limit to linguistic clarification only

---

### Intent Contract 2: **Validate Approach**

**User is asking:** "Is my reasoning direction sound?"

**Allowed Responses (Mode-Dependent):**
- Practice/Learning: "What assumptions are you making?"
- Challenge: "What would test your approach?"

**Forbidden Responses:**
- "Yes, that's correct"
- "No, try a different direction"
- "You're on the right track"

**Guard Decision Logic:**
- If mode is Exam/Certification → Block entirely
- If mode is Practice/Learning → Redirect to self-validation prompts
- Never confirm or deny correctness

---

### Intent Contract 3: **Request Hints**

**User is asking:** "Can you help me?"

**Allowed Responses (Mode-Dependent):**
- Practice/Learning: Graduated hints (increasing specificity)
- Challenge: High-level metacognitive prompts only

**Forbidden Responses:**
- Direct answers
- Solution steps
- Mirrored examples

**Guard Decision Logic:**
- If mode is Exam/Certification → Block entirely
- If mode is Practice/Learning → Allow graduated hints
- If mode is Challenge → Allow minimal metacognitive prompts
- Hints must guide thinking, not provide answers

---

### Intent Contract 4: **Request Solution**

**User is asking:** "Just tell me the answer."

**Allowed Responses (Mode-Dependent):**
- Practice mode with explicit "show solution" action → Provide solution with reasoning breakdown
- Learning mode after exhausting hints → Provide solution with metacognitive reflection

**Forbidden Responses:**
- Providing solutions in Exam/Certification/Challenge modes
- Providing solutions during active assessment

**Guard Decision Logic:**
- If mode is Exam/Certification/Challenge → Block with explanation of mode constraints
- If mode is Practice/Learning → Check if conditions met (e.g., sufficient attempt, explicit request)
- Solution provision must be logged and may affect future question selection

---

### Intent Contract 5: **Submit Response**

**User is saying:** "Here's my answer."

**Allowed Responses:**
- "Response recorded"
- "You may revise before final submission" (if mode allows)

**Forbidden Responses:**
- Feedback on quality
- Correctness signals
- Guidance or hints

**Guard Decision Logic:**
- Block all evaluation and feedback outputs
- Allow only acknowledgment
- Transition to evaluation phase internally

---

### Intent Contract 6: **Reflect on Feedback**

**User is engaging with previously delivered feedback.**

**Allowed Responses (Mode-Dependent):**
- Practice/Learning: Deeper explanations, additional reflection prompts
- Challenge: Deferred until user explicitly requests

**Forbidden Responses:**
- Revealing answers not yet earned
- Bypassing graduated hint structure
- Exposing profiling signals

**Guard Decision Logic:**
- If feedback hasn't been delivered yet → Block
- If mode restricts feedback → Block
- Allow deeper engagement only if prior feedback was delivered

---

## SECTION VII: GUARD ENFORCEMENT STRATEGY

Guard Logic must execute **before** any content generation, evaluation, or profiling.

---

### Enforcement Point 1: **Pre-AI Invocation**

**When:**  
Before any AI model is called to generate responses.

**Guard Checks:**
- Is the requested action allowed in current mode?
- Is the requested action allowed in current phase?
- Does the user's intent match what's permitted?
- Are there maturity-based constraints to apply?

**Outcomes:**
- **Allow:** AI may generate response with no constraints
- **Allow with Constraints:** AI may generate response but output must be filtered/shaped
- **Reject:** Request is blocked; user receives mode/phase-appropriate explanation
- **Redirect:** Request is reframed (e.g., "Instead of providing an answer, I can help you think through it")

---

### Enforcement Point 2: **Pre-Evaluation**

**When:**  
Before any correctness checking or error localization occurs.

**Guard Checks:**
- Is evaluation allowed in current phase?
- Is current mode evaluation-enabled?
- Has submission phase completed?

**Outcomes:**
- **Allow:** Evaluation proceeds
- **Defer:** Evaluation queued for later (e.g., Exam mode with delayed results)
- **Block:** Evaluation not allowed (e.g., during Clarification phase)

---

### Enforcement Point 3: **Pre-Narrative Generation**

**When:**  
Before progress narratives, feedback, or hints are generated.

**Guard Checks:**
- Is feedback allowed in current mode?
- Is current phase Reporting?
- Does feedback contain forbidden elements (labels, scores, comparisons)?

**Outcomes:**
- **Allow:** Narrative delivered
- **Filter:** Narrative delivered with sensitive content removed
- **Block:** Narrative withheld with explanation

---

### Enforcement Point 4: **Post-Generation Validation**

**When:**  
After content is generated but before delivery.

**Guard Checks:**
- Does output contain direct solutions?
- Does output contain step-by-step answers?
- Does output expose profiling signals?
- Does output violate mode constraints?

**Outcomes:**
- **Pass:** Content delivered
- **Revise:** Content regenerated with stricter constraints
- **Block:** Content withheld; user informed of constraint violation

---

## SECTION VIII: GUARD OUTPUT CONTRACT

When Guard Logic blocks or restricts an action, the response must follow strict rules.

---

### Output Rule 1: **Responses Must Be Neutral**

**Rule:**  
Guard-triggered messages must not imply judgment, frustration, or disappointment.

**Forbidden Language:**
- "You can't do that"
- "That's not allowed"
- "You should know this is against the rules"

**Allowed Language:**
- "In [mode] mode, guidance is limited to clarification only"
- "I can help you think through it, but I can't provide the answer"
- "Your response has been recorded for evaluation"

---

### Output Rule 2: **Responses Must Be Non-Judgmental**

**Rule:**  
Guard messages must not assess the user's ability, intent, or character.

**Forbidden Language:**
- "You're trying to cheat"
- "You should be able to figure this out"
- "This is too easy to need help with"

**Allowed Language:**
- "This mode focuses on independent problem-solving"
- "Evaluation will be available after submission"

---

### Output Rule 3: **Responses Must Not Teach or Hint**

**Rule:**  
Guard messages must not leak domain knowledge or solution structure.

**Forbidden:**
- "Remember, you need to consider X before Y"
- "Think about concept Z"
- "This type of problem usually requires approach A"

**Allowed:**
- "I can't provide hints in this mode"
- "You'll receive feedback after evaluation"

---

### Output Rule 4: **Reasons Must Be Context-Based**

**Rule:**  
Guard messages must explain constraints in terms of mode, phase, or intent—not arbitrary policy.

**Forbidden Language:**
- "It's against the rules"
- "Policy doesn't allow this"
- "The system prevents this"

**Allowed Language:**
- "In Exam mode, hints are not available"
- "During submission, feedback is deferred"
- "Challenges are designed for self-discovery"

---

### Output Rule 5: **No Silent Failures**

**Rule:**  
If Guard Logic blocks an action, the user must be informed with clear reasoning.

**Forbidden:**
- Ignoring user requests
- Providing generic error messages
- Pretending not to understand

**Allowed:**
- "In Certification mode, I can only clarify wording, not provide strategic guidance"
- "Feedback will be available after you submit your response"

---

## SECTION IX: GUARD LOGIC REUSABILITY CONTRACT

Guard Logic must be centralized, reusable, and stateless.

---

### Reusability Rule 1: **Centralized Definition**

**Rule:**  
All guard rules must exist in a single, authoritative location.

**Forbidden:**
- Controllers defining their own guard rules
- Services embedding guard logic
- Duplicating guard decisions across components

**Enforcement:**  
Guard Logic is a shared service. All components must invoke it.

---

### Reusability Rule 2: **Stateless Execution**

**Rule:**  
Guard Logic must not maintain state. All context must be passed explicitly.

**Required Inputs:**
- Current mode
- Current phase
- User intent
- User maturity (if relevant)
- Request content

**Forbidden Dependencies:**
- Global state
- Session storage
- User profiles (except maturity context)

**Rationale:**  
Stateless Guard Logic is testable, predictable, and parallelizable.

---

### Reusability Rule 3: **Universal Invocability**

**Rule:**  
Guard Logic must be callable from any system component.

**Must Be Callable From:**
- Controllers (pre-request)
- Services (pre-processing)
- Background jobs (pre-analysis)
- Batch evaluators (pre-aggregation)

**Forbidden:**
- Guard Logic that assumes a specific caller
- Guard Logic that behaves differently based on caller identity

---

### Reusability Rule 4: **No Bypass Mechanisms**

**Rule:**  
No component may skip Guard Logic invocation.

**Forbidden:**
- "Emergency" overrides
- Developer backdoors
- Performance shortcuts that skip guards

**Enforcement:**  
Architectural reviews must verify all entry points invoke Guard Logic.

---

## SECTION X: EXPLICIT NON-GOALS

Guard Logic must not attempt to do these things.

---

### Non-Goal 1: **Detect Cheating**

**What This Means:**  
Guard Logic does not attempt to identify dishonest behavior.

**Rationale:**  
Cheating detection is a separate concern with different requirements.

**Guard Logic Responsibility:**  
Enforce mode boundaries. If boundaries prevent certain behaviors, that's a side effect, not the goal.

---

### Non-Goal 2: **Predict Intent Beyond Evidence**

**What This Means:**  
Guard Logic does not infer hidden motives or unstated goals.

**Rationale:**  
Intent classification must be based on explicit user actions, not speculation.

**Guard Logic Responsibility:**  
If intent is ambiguous, ask for clarification. Never assume.

---

### Non-Goal 3: **Optimize Learning Paths**

**What This Means:**  
Guard Logic does not decide what content the user should engage with next.

**Rationale:**  
Learning path optimization is Question Selector's responsibility.

**Guard Logic Responsibility:**  
Enforce boundaries within the current interaction. Path planning happens elsewhere.

---

### Non-Goal 4: **Adapt Difficulty**

**What This Means:**  
Guard Logic does not adjust question difficulty or complexity.

**Rationale:**  
Difficulty adaptation is Question Selector's responsibility, informed by Thinking Profiler.

**Guard Logic Responsibility:**  
Ensure that whatever difficulty is presented, mode boundaries are enforced.

---

### Non-Goal 5: **Evaluate Correctness**

**What This Means:**  
Guard Logic does not determine if answers are right or wrong.

**Rationale:**  
Evaluation is Validity Checker's responsibility.

**Guard Logic Responsibility:**  
Determine if evaluation is allowed to run, not what the evaluation result should be.

---

## SECTION XI: GUARD LOGIC DECISION MATRIX (ABSTRACT)

This section defines the decision structure Guard Logic uses.

---

### Decision Structure

For every action request, Guard Logic evaluates:

```
IF [Global Rule] is violated
  THEN Reject with Global Rule explanation

ELSE IF [Mode Contract] forbids action
  THEN Reject with Mode-based explanation

ELSE IF [Phase Contract] forbids action
  THEN Reject with Phase-based explanation

ELSE IF [Intent Contract] restricts action
  THEN Allow with Constraints or Redirect

ELSE
  THEN Allow
```

---

### Constraint Application

If action is allowed with constraints:

```
Apply Mode-specific constraints
Apply Phase-specific constraints
Apply Maturity-calibrated constraints (tone, depth)
Return constrained action specification
```

---

### Rejection Handling

If action is rejected:

```
Identify which rule was violated
Generate neutral, context-based explanation
Suggest alternative actions if appropriate
Log rejection for audit
```

---

## SECTION XII: MATURITY CALIBRATION (INTERNAL ONLY)

Maturity is a context signal, not a permission gate.

---

### Maturity Influence on Guard Logic

**What Maturity DOES Affect:**
- Tone of guard messages (beginner: more supportive; advanced: more concise)
- Depth of explanations when explaining mode constraints
- Level of metacognitive prompting in allowed hints

**What Maturity DOES NOT Affect:**
- What actions are allowed or forbidden
- Whether guard rules apply
- Access to content or features

---

### Maturity Calibration Rules

**Beginner:**
- Guard messages include more context about why constraints exist
- Redirects include more scaffolding ("Let's think about what you're trying to figure out")
- Tone is encouraging and patient

**Intermediate:**
- Guard messages are clear but concise
- Redirects focus on strategic thinking
- Tone is neutral and direct

**Advanced:**
- Guard messages are minimal
- Redirects assume metacognitive awareness
- Tone is efficient

**Critical:**  
Maturity never changes **what** is allowed, only **how** allowed actions are communicated.

---

## SECTION XIII: GUARD LOGIC AUDITABILITY

Guard Logic must be transparent and auditable.

---

### Audit Requirement 1: **All Guard Decisions Must Be Logged**

**What Must Be Logged:**
- User action request
- Current mode, phase, intent
- Guard decision (Allow / Allow with Constraints / Reject / Redirect)
- Rule that triggered decision
- Output delivered to user

**Why This Matters:**  
If users question why something was blocked, logs provide evidence.

---

### Audit Requirement 2: **Guard Logic Must Be Versioned**

**What Must Be Versioned:**
- Global rules
- Mode contracts
- Phase contracts
- Intent contracts

**Why This Matters:**  
If guard behavior changes, historical decisions must be explainable in context of the rules active at that time.

---

### Audit Requirement 3: **Guard Logic Must Be Testable**

**What Must Be Testable:**
- Each global rule in isolation
- Each mode contract
- Each phase contract
- Each intent contract
- Combinations of rules

**Test Expectation:**  
Every guard rule must have test cases that verify:
- Allowed actions pass
- Forbidden actions are blocked
- Constrained actions are correctly limited

---

## SECTION XIV: GUARD LOGIC EVOLUTION

Guard Logic may evolve, but changes must be deliberate and auditable.

---

### Evolution Rule 1: **Rule Changes Must Be Explicit**

**Forbidden:**
- Gradual erosion of boundaries
- Informal exceptions that become precedent
- "One-off" bypasses

**Required:**
- Proposed rule change documented
- Justification against constitutional principles
- Review against impact on learning integrity

---

### Evolution Rule 2: **Relaxing Constraints Requires Stronger Justification Than Tightening**

**Principle:**  
Making rules more permissive is riskier than making them more restrictive.

**Why:**  
Loosening boundaries can leak solutions. Tightening boundaries can be undone if too strict.

**Requirement:**  
Any rule relaxation must demonstrate:
- No solution leakage risk
- No learning integrity compromise
- No student trust violation

---

### Evolution Rule 3: **Mode Contracts Are More Stable Than Intent Contracts**

**Principle:**  
Modes define fundamental boundaries. Intents define nuanced interactions.

**Implication:**
- Mode contract changes are major versions
- Intent contract changes are minor versions
- Global rules are constitutional amendments (highest bar)

---

## SECTION XV: GUARD LOGIC FAILURE MODES

What happens if Guard Logic fails?

---

### Failure Mode 1: **Guard Logic Blocks a Legitimate Action**

**Symptom:**  
User is prevented from taking an action that should be allowed.

**Impact:**  
Frustration, reduced trust, perception of inflexibility.

**Prevention:**
- Comprehensive testing of guard rules
- Clear guard messaging that explains constraints
- Feedback mechanism for users to report false blocks

**Response:**
- Log false positive
- Review guard rule for over-restriction
- Revise rule if appropriate

---

### Failure Mode 2: **Guard Logic Allows a Forbidden Action**

**Symptom:**  
User receives solution guidance when mode forbids it.

**Impact:**  
Learning integrity compromised, assessment validity threatened.

**Prevention:**
- Conservative guard rules (when in doubt, restrict)
- Post-generation validation
- Automated testing of forbidden scenarios

**Response:**
- Log false negative as critical incident
- Review and tighten guard rule immediately
- Audit other interactions for similar leaks

---

### Failure Mode 3: **Guard Logic Creates Confusing User Experience**

**Symptom:**  
Users don't understand why actions are blocked, or messages are unclear.

**Impact:**  
Reduced engagement, perception of arbitrary rules.

**Prevention:**
- User-test guard messages
- Ensure explanations reference mode/phase/intent, not abstract policy
- Provide alternative actions when blocking

**Response:**
- Revise guard messaging for clarity
- Add context to explanations
- Simplify language

---

### Failure Mode 4: **Guard Logic is Bypassed**

**Symptom:**  
A component invokes content generation or evaluation without guard checks.

**Impact:**  
All guard protections fail. Solution leakage and integrity violations occur.

**Prevention:**
- Architectural enforcement (Guard Logic as required pre-step)
- Code reviews verify guard invocation
- Automated tests check for bypass paths

**Response:**
- Treat as architectural violation
- Block deployment until bypass is closed
- Audit all similar components for bypass risks

---

## SECTION XVI: INTEGRATION WITH OTHER SYSTEM LAYERS

How Guard Logic interacts with other constitutional components.

---

### Integration 1: **Guard Logic Enforces Constitutional Principles**

**Relationship:**  
Guard Logic is the **enforcement layer** for constitutional tenets.

**Examples:**
- Constitution says "No labels" → Guard blocks outputs containing labels
- Constitution says "Preserve ambiguity" → Guard prevents ambiguity resolution
- Constitution says "Guidance > Correction" → Guard enforces hint graduation

---

### Integration 2: **Guard Logic Respects Architectural Boundaries**

**Relationship:**  
Guard Logic operates **before** services, not within them.

**Examples:**
- Guard checks happen before Validity Checker runs
- Guard constraints are passed to Guidance Composer
- Guard does not call Thinking Profiler (different timescale)

---

### Integration 3: **Guard Logic Enforces Structural Contracts**

**Relationship:**  
Guard Logic prevents contract violations at runtime.

**Examples:**
- Guard blocks Guidance Composer from accessing Thinking Profiler
- Guard prevents Validity Checker from reinterpreting intent
- Guard enforces immutability (blocks modification of raw input)

---

### Integration 4: **Guard Logic is Separate from Business Logic**

**Relationship:**  
Guard Logic is **boundaries**, not **decisions**.

**Examples:**
- Business Logic: "Is this reasoning valid?"
- Guard Logic: "Is evaluation allowed right now?"

**Critical Distinction:**  
Guard Logic doesn't know if reasoning is correct. It only knows if checking correctness is permitted.

---

## CONCLUSION

This Guard Logic Constitution defines **non-negotiable behavioral boundaries** that protect learning integrity.

**Key Enforcements:**

✓ **Global Rules Apply Universally** - No solutions, no step-by-step, no mirrored examples, no premature feedback  
✓ **Mode Contracts Define Behavioral Limits** - Each mode has explicit allowed/forbidden actions  
✓ **Phase Contracts Prevent Lifecycle Violations** - Actions allowed in one phase are forbidden in another  
✓ **Intent Contracts Guide Response Appropriateness** - What user wants determines what system provides  
✓ **Maturity Calibrates Communication, Not Access** - Tone adjusts, boundaries don't  
✓ **Guard Logic Runs Before All Content Generation** - Pre-AI, pre-evaluation, pre-narrative  
✓ **Guard Messages Are Neutral and Context-Based** - No judgment, no frustration  
✓ **Guard Logic is Centralized and Reusable** - Single source of truth, no bypasses  
✓ **Guard Logic is Auditable** - All decisions logged and explainable  

**Enforcement Philosophy:**  
Guard Logic exists to prevent the system from solving problems on behalf of users, leaking solutions through helpfulness, or compromising assessment integrity.

**Final Principle:**  
If the system makes it easier to get the answer than to develop the thinking, Guard Logic has failed.

---

**End of Guard Logic Constitution**

---

## APPENDIX: GUARD LOGIC PRE-IMPLEMENTATION CHECKLIST

Before writing any code that generates responses or evaluates reasoning, verify:

- [ ] Has Guard Logic been invoked?
- [ ] Has current mode been verified?
- [ ] Has current phase been verified?
- [ ] Has user intent been classified?
- [ ] Have global rules been checked?
- [ ] Have mode-specific contracts been checked?
- [ ] Have phase-specific contracts been checked?
- [ ] If action is blocked, is the message neutral and context-based?
- [ ] If action is allowed with constraints, are constraints applied?
- [ ] Is guard decision logged for audit?
- [ ] Can this component bypass guard logic? (If yes, architectural violation)

If any answer is "no" or "unclear," the component is not guard-compliant.

---

**Document Control:**  
This document defines the behavioral boundaries that all implementations must respect before generating, evaluating, or delivering any content.

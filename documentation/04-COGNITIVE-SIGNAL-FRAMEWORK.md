# COGNITIVE SIGNAL FRAMEWORK

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** FROZEN FOR MVP  
**Parent Documents:** 00-SYSTEM-CONSTITUTION.md, 01-ARCHITECTURAL-BOUNDARIES.md, 02-STRUCTURAL-CONTRACTS.md, 03-GUARD-LOGIC-CONSTITUTION.md

---

## PREAMBLE

This document defines the **descriptive cognitive signals** that capture how humans think under uncertainty.

**Core Truth:**  
These signals describe thinking behavior, not correctness, skill mastery, solution quality, speed, or polish.

**Immutability:**  
This framework is **frozen for MVP**. Modifications require explicit versioning and constitutional review.

**Critical Prohibition:**  
These signals must **never** be used for grading, ranking, coaching, recommendations, or pass/fail decisions.

---

## SECTION I: PURPOSE OF COGNITIVE SIGNALS

### What Cognitive Signals Capture

Cognitive signals capture:

- **How users think** under uncertainty, ambiguity, and incomplete information
- **Patterns of reasoning behavior** that are observable and repeatable
- **Thinking approaches** that can be compared across time for the same user
- **Behavioral tendencies** that are interpretable relative to user maturity

### What Cognitive Signals Do NOT Capture

Cognitive signals are **not**:

- **Correctness** - Whether the answer is right or wrong
- **Skill Mastery** - Whether the user has learned a concept
- **Solution Quality** - Whether the solution is optimal or elegant
- **Speed** - How quickly the user responds
- **Polish** - How well-formatted or professional the response is

**Fundamental Distinction:**  
Cognitive signals are **descriptive**, not **evaluative**.

They describe **what the user does**, not **how good they are**.

---

## SECTION II: FORBIDDEN USES

These signals must **never** be used for:

### Forbidden Use 1: Grading

**What This Means:**  
Signals must not determine academic scores, marks, or grades.

**Why:**  
Grading evaluates correctness. Signals describe thinking style.

**Violation Example:**  
"User scored low on Assumption Explicitness, therefore receives 60%."

---

### Forbidden Use 2: Pass/Fail Decisions

**What This Means:**  
Signals must not determine whether a user passes or fails an assessment.

**Why:**  
Pass/fail is outcome-based. Signals are process-based.

**Violation Example:**  
"User exhibits low Ambiguity Handling, therefore fails certification."

---

### Forbidden Use 3: Ranking Users

**What This Means:**  
Signals must not be used to compare users against each other.

**Why:**  
Rankings create competition. Signals describe individual thinking patterns.

**Violation Example:**  
"User ranks 45th percentile in Risk Awareness."

---

### Forbidden Use 4: Certification Eligibility

**What This Means:**  
Signals must not determine who can attempt or pass certification.

**Why:**  
Certification validates competency. Signals describe behavior.

**Violation Example:**  
"User must achieve 'High' in all signals before attempting certification."

---

### Forbidden Use 5: Coaching Advice

**What This Means:**  
Signals must not be directly translated into "you should" statements.

**Why:**  
Coaching is prescriptive. Signals are descriptive.

**Violation Example:**  
"Your Assumption Explicitness is low. You should state assumptions more clearly."

---

### Forbidden Use 6: Recommendations

**What This Means:**  
Signals must not drive "do this next" suggestions.

**Why:**  
Recommendations are directive. Signals inform adaptive question selection, not user instructions.

**Violation Example:**  
"Based on your low Clarification-Seeking, we recommend this tutorial."

---

### Forbidden Use 7: Direct User Exposure

**What This Means:**  
Signals must not be shown to users in any form.

**Why:**  
Exposure creates self-consciousness and gaming behavior.

**Violation Example:**  
Dashboard showing "Your Cognitive Profile: Ambiguity Handling - Low."

---

### Constitutional Violation Rule

**If any of the above occurs, the system is violating its constitutional principles.**

Enforcement: Immediate feature disable and architectural review required.

---

## SECTION III: SIGNAL DESIGN PRINCIPLES

Every cognitive signal must satisfy **all five** of these principles.

---

### Principle 1: Observable

**Rule:**  
Signals must be inferable from user actions, text, or interactions.

**Allowed:**
- Analyzing what the user wrote
- Observing what clarifying questions were asked
- Noting what was acknowledged or ignored

**Forbidden:**
- Speculating about user's mental state
- Inferring intent beyond evidence
- Assuming motivations

**Test:**  
"Can two independent observers agree on the evidence?"

If no, the signal is not observable.

---

### Principle 2: Descriptive Only

**Rule:**  
Signals state what happened, not what should have happened.

**Allowed:**
- "User proceeded without clarifying ambiguity"
- "User stated three assumptions explicitly"
- "User asked two clarifying questions before submission"

**Forbidden:**
- "User failed to clarify ambiguity"
- "User should have stated assumptions"
- "User needed to ask more questions"

**Test:**  
"Does the signal language imply a correct way to behave?"

If yes, the signal is evaluative, not descriptive.

---

### Principle 3: Contextual

**Rule:**  
Signals must be interpreted relative to context.

**Required Context:**
- **Scenario Type** - Simple, complex, ambiguous, open-ended
- **Ambiguity Level** - How much information was deliberately withheld
- **User Maturity** - Beginner, intermediate, advanced

**Why:**  
A beginner not stating assumptions is typical. An advanced user not stating assumptions may indicate overconfidence or oversight.

**Test:**  
"Does the signal interpretation change based on user maturity?"

If no, the signal may be too rigid.

---

### Principle 4: Non-Punitive

**Rule:**  
"Low" is not failure. "High" is not praise.

**Critical Truth:**  
Signals describe tendencies. No level is inherently good or bad.

**Examples:**

- **Low Ambiguity Handling** may indicate decisiveness or overconfidence
- **High Ambiguity Handling** may indicate thoroughness or hesitation
- **Initiative-leaning stance** may indicate proactiveness or recklessness
- **Caution-leaning stance** may indicate carefulness or fear of action

**Test:**  
"Can a user with 'low' on every signal still produce excellent work?"

If no, the signals have become evaluative.

---

### Principle 5: Stable Over Time

**Rule:**  
Signals are slow-changing tendencies, not momentary mistakes.

**Why:**  
A single instance of missing an assumption is not a pattern.

**Signal Extraction Requirements:**
- Signals must be extracted from multiple interactions
- Single-event anomalies must not dominate signal values
- Recency must be weighted, but not exclusively

**Test:**  
"Does one bad day permanently mark the user?"

If yes, the signal is too volatile.

---

## SECTION IV: FROZEN SIGNAL SET (VERSION 1.0)

This signal set is **locked for MVP**.

**Change Rules:**
- **Additions:** Allowed in future versions with explicit justification
- **Modifications:** Discouraged; requires constitutional review
- **Removals:** Forbidden; breaks backward compatibility

---

### Signal 1: **Ambiguity Handling**

**What It Captures:**  
How the user reacts when requirements are unclear or incomplete.

**Observable Behaviors:**
- Does the user acknowledge uncertainty?
- Does the user state what is unclear?
- Does the user adapt behavior in response to ambiguity?

**Levels:**

**Low:**  
User avoids ambiguity, rushes forward, or ignores gaps.

**Evidence Examples:**
- Proceeds without acknowledging missing information
- Makes assumptions without noting them
- Does not ask clarifying questions when information is absent

**Medium:**  
User acknowledges uncertainty but proceeds cautiously.

**Evidence Examples:**
- Notes that information is missing
- Proceeds with caveats
- Asks some clarifying questions

**High:**  
User explicitly recognizes ambiguity and adapts behavior accordingly.

**Evidence Examples:**
- Explicitly states what is ambiguous
- Asks targeted clarifying questions
- Adjusts reasoning based on uncertainty

**Contextual Interpretation:**
- **Beginner:** Low is typical; ambiguity recognition develops with experience
- **Intermediate:** Medium is expected; user is learning to identify gaps
- **Advanced:** High is common; ambiguity is seen as part of problem space

**Not a Judgment:**  
Low does not mean failure. Some problems benefit from decisive action despite ambiguity.

---

### Signal 2: **Assumption Explicitness**

**What It Captures:**  
Whether the user makes assumptions visible or keeps them implicit.

**Observable Behaviors:**
- Does the user state assumptions?
- Are assumptions acknowledged or hidden?
- Does the user recognize when they are assuming?

**Levels:**

**Low:**  
Assumptions are hidden, unstated, or absent from reasoning.

**Evidence Examples:**
- Proceeds with assumptions but does not mention them
- Reasoning includes gaps where assumptions fill in
- Does not distinguish between given information and inferred information

**Medium:**  
Some assumptions are stated; others remain implicit.

**Evidence Examples:**
- States major assumptions but omits minor ones
- Acknowledges some uncertainty without full assumption disclosure
- Mix of explicit and implicit reasoning

**High:**  
Assumptions are clearly articulated or explicitly acknowledged.

**Evidence Examples:**
- Begins reasoning with "Assuming X..."
- Notes when making inferential leaps
- Distinguishes clearly between facts and assumptions

**Contextual Interpretation:**
- **Beginner:** Low is typical; assumption awareness develops with practice
- **Intermediate:** Medium is expected; user is learning to surface reasoning
- **Advanced:** High is common; explicit reasoning is habitual

**Not a Judgment:**  
Low does not mean poor thinking. Some contexts favor intuitive leaps over explicit documentation.

---

### Signal 3: **Clarification-Seeking Behavior**

**What It Captures:**  
How and whether the user seeks clarity before acting.

**Observable Behaviors:**
- Does the user ask questions?
- When does the user ask (before, during, after reasoning)?
- What types of questions are asked?

**Levels:**

**Low:**  
User does not seek clarification even when ambiguity exists.

**Evidence Examples:**
- Proceeds without asking questions
- Submits answer without engaging clarification phase
- Does not use available clarification mechanisms

**Medium:**  
User asks limited or late clarifying questions.

**Evidence Examples:**
- Asks questions after already committing to approach
- Asks vague or unfocused questions
- Engages clarification minimally

**High:**  
User proactively seeks clarity at appropriate points.

**Evidence Examples:**
- Asks targeted questions before committing to approach
- Identifies specific gaps and requests clarification
- Uses clarification to reduce uncertainty systematically

**Critical Note:**  
**Asking bad questions still counts as clarification-seeking behavior.**

This signal captures **whether** the user seeks clarity, not **how effectively** they do so.

**Contextual Interpretation:**
- **Beginner:** Low is acceptable; user may not know what to ask
- **Intermediate:** Medium is expected; user is learning to formulate questions
- **Advanced:** High is common; user knows what clarity is needed

**Not a Judgment:**  
Low does not mean incompetence. Some users prefer exploration over clarification.

---

### Signal 4: **Structuring of Thought**

**What It Captures:**  
How organized the user's thinking appears in expression.

**Observable Behaviors:**
- Is reasoning presented linearly or scattered?
- Are ideas grouped logically?
- Is there visible sequencing or flow?

**Levels:**

**Low:**  
Reasoning is scattered, listless, or stream-of-consciousness.

**Evidence Examples:**
- Ideas appear in random order
- No visible grouping or categorization
- Difficult to follow logical flow

**Medium:**  
Some structure is present; partial sequencing or grouping.

**Evidence Examples:**
- Main ideas are grouped, but details are mixed
- Some logical progression visible
- Occasional tangents or backtracking

**High:**  
Clear breakdown, ordering, or grouping of ideas.

**Evidence Examples:**
- Reasoning is presented step-by-step
- Ideas are categorized or grouped thematically
- Logical flow is easy to follow

**Contextual Interpretation:**
- **Beginner:** Low is typical; structured expression develops over time
- **Intermediate:** Medium is expected; user is learning to organize thoughts
- **Advanced:** High is common; clear structure is natural

**Not a Judgment:**  
Low does not mean poor thinking. Some breakthroughs come from unstructured exploration.

---

### Signal 5: **Risk Awareness**

**What It Captures:**  
Whether the user recognizes tradeoffs, risks, or unknowns.

**Observable Behaviors:**
- Does the user mention potential downsides?
- Are tradeoffs acknowledged?
- Does reasoning include "what could go wrong?"

**Levels:**

**Low:**  
User proceeds as if the problem is risk-free.

**Evidence Examples:**
- No mention of potential issues
- Reasoning assumes best-case scenarios
- Tradeoffs are not acknowledged

**Medium:**  
User mentions risks vaguely or in passing.

**Evidence Examples:**
- Brief acknowledgment of potential issues
- General awareness of tradeoffs
- Risks mentioned but not explored

**High:**  
User explicitly identifies potential risks or consequences.

**Evidence Examples:**
- Specific risks are named
- Tradeoffs are analyzed
- Reasoning includes contingency considerations

**Contextual Interpretation:**
- **Beginner:** Low is typical; risk awareness develops with experience
- **Intermediate:** Medium is expected; user is learning to anticipate issues
- **Advanced:** High is common; risk thinking is integrated

**Not a Judgment:**  
Low does not mean recklessness. Some problems benefit from optimistic forward momentum.

---

### Signal 6: **Initiative vs Caution**

**What It Captures:**  
The user's natural stance when acting under uncertainty.

**Spectrum:**

**Initiative-Leaning:**  
Acts quickly, fills gaps independently, prefers action over validation.

**Evidence Examples:**
- Proceeds without extensive clarification
- Makes assumptions to move forward
- Favors doing over overthinking

**Balanced:**  
Mixes action with validation, alternates between moving forward and checking.

**Evidence Examples:**
- Takes some initiative, then validates
- Asks some questions, then proceeds
- Balances decisiveness with caution

**Caution-Leaning:**  
Hesitates until clarity or confirmation is obtained.

**Evidence Examples:**
- Seeks extensive clarification before acting
- Delays action until uncertainty is minimized
- Prefers validation over rapid progress

**Critical Note:**  
**This is a stance, not a virtue.**

Initiative is not better than caution. Caution is not better than initiative.

**Contextual Interpretation:**
- Context determines appropriateness
- High-stakes problems may favor caution
- Exploratory problems may favor initiative
- Maturity does not predict stance

**Not a Judgment:**  
Initiative-leaning users are not reckless. Caution-leaning users are not timid. This is behavioral tendency, not competence.

---

### Signal 7: **Confidence vs Uncertainty**

**What It Captures:**  
Tone and certainty in expression, **not correctness**.

**Critical Distinction:**  
This signal captures **how confident the user sounds**, not **whether they are right**.

**Spectrum:**

**Confident:**  
Assertive language, decisive framing, definitive statements.

**Evidence Examples:**
- "The answer is X"
- "This is clearly the right approach"
- No hedging or qualifiers

**Balanced:**  
Measured confidence with caveats and acknowledgments of uncertainty.

**Evidence Examples:**
- "I believe X, though Y is also possible"
- "This approach seems sound, but..."
- Balances assertion with acknowledgment of limits

**Uncertain:**  
Hesitant, tentative, or unsure tone.

**Evidence Examples:**
- "I'm not sure, but maybe..."
- Frequent qualifiers ("possibly," "perhaps," "might")
- Self-doubt expressed explicitly

**Critical Note:**  
**Confidence does not correlate with correctness.**

A user can be confidently wrong or uncertainly correct.

**Contextual Interpretation:**
- **Beginner:** Uncertainty is typical and healthy
- **Intermediate:** Balanced confidence develops with experience
- **Advanced:** Confidence varies by domain familiarity

**Not a Judgment:**  
Confidence is not better than uncertainty. Overconfidence can be dangerous. Appropriate uncertainty is wisdom.

---

## SECTION V: EVIDENCE RULES

These rules govern how signals are extracted and documented.

---

### Evidence Rule 1: **Every Signal Must Include Evidence**

**Rule:**  
No signal may be assigned without supporting evidence.

**Evidence Types:**

1. **Short Quotes**  
   Direct excerpts from user responses.

2. **Paraphrases**  
   Summarized descriptions of user behavior.

3. **Interaction References**  
   "User asked 3 clarifying questions in Phase 1."

**Format:**
```json
{
  "signal": "Ambiguity Handling",
  "level": "medium",
  "evidence": [
    "User stated: 'I notice the problem doesn't specify X'",
    "User proceeded with reasoning despite noting gap"
  ]
}
```

---

### Evidence Rule 2: **Insufficient Evidence Must Be Acknowledged**

**Rule:**  
If evidence is missing or weak, the signal must note this explicitly.

**Format:**
```json
{
  "signal": "Risk Awareness",
  "level": "low",
  "evidence": ["insufficient evidence"],
  "note": "User response too brief to assess risk awareness"
}
```

**Forbidden:**  
Assigning a signal level based on speculation or inference beyond evidence.

---

### Evidence Rule 3: **No Fabricated Reasoning**

**Rule:**  
Evidence must come from actual user behavior. Inferred or imagined reasoning is forbidden.

**Allowed:**
- "User wrote: 'Assuming the system is online...'"
- "User did not ask clarifying questions"

**Forbidden:**
- "User probably assumed the system was online" (if not stated)
- "User must have considered risks" (if not mentioned)

**Enforcement:**  
If evidence is not directly observable, it is not evidence.

---

### Evidence Rule 4: **Evidence Must Be Context-Specific**

**Rule:**  
Evidence must reference the specific scenario, question, or interaction.

**Allowed:**
- "In Scenario 3, user acknowledged missing data"
- "During submission phase, user stated two assumptions"

**Forbidden:**
- "User generally handles ambiguity well"
- "User often states assumptions"

**Rationale:**  
Signals are extracted from specific behaviors, not generalized impressions.

---

## SECTION VI: RELATION TO USER MATURITY

Signals are **never interpreted in isolation**.

They must **always be contextualized** relative to user maturity.

---

### Contextualization Rule 1: **Maturity is the Baseline**

**Rule:**  
Signal levels must be interpreted relative to what is typical for the user's maturity level.

**Examples:**

**Beginner with Low Assumption Explicitness:**
- Typical and expected
- Not a weakness
- Part of developmental stage

**Advanced user with Low Assumption Explicitness:**
- May indicate overconfidence
- May indicate domain unfamiliarity
- Requires deeper context

**Enforcement:**  
Signal interpretations must include maturity context.

---

### Contextualization Rule 2: **Growth is Relative**

**Rule:**  
Signal changes over time are meaningful only relative to the user's own baseline.

**Allowed:**
- "User's Ambiguity Handling has increased from Low to Medium over 8 weeks"
- "User's Clarification-Seeking is becoming more targeted"

**Forbidden:**
- "User is below average for their maturity level"
- "User should be at High by now"

**Rationale:**  
Growth is personal, not comparative.

---

### Contextualization Rule 3: **No Maturity-Based Prescriptions**

**Rule:**  
Maturity context explains behavior; it does not prescribe correction.

**Allowed:**
- "For a beginner, low Assumption Explicitness is typical and not a concern."

**Forbidden:**
- "User should improve Assumption Explicitness to match intermediate level."

**Rationale:**  
Contextualization is descriptive, not prescriptive.

---

## SECTION VII: OUTPUT CONSTRAINTS

Signals are stored as descriptive artifacts. They do not trigger actions directly.

---

### Output Constraint 1: **Signals Are Storage Artifacts**

**Rule:**  
Signals are written to storage as structured data. They do not generate user-facing outputs.

**Allowed:**
- Storing signal levels with evidence in database
- Using signals to inform Question Selector (via Thinking Profiler)

**Forbidden:**
- Generating feedback based directly on signal levels
- Displaying signals to users
- Creating "improvement suggestions" from signals

---

### Output Constraint 2: **Signals Feed Profiling, Not Evaluation**

**Rule:**  
Signals may influence future question selection via Thinking Profiler. They must never influence correctness evaluation.

**Allowed:**
- Thinking Profiler aggregates signals over time
- Question Selector uses aggregated patterns to weight question types

**Forbidden:**
- Validity Checker adjusting correctness thresholds based on signals
- Guidance Composer providing different hints based on signals

**Rationale:**  
Evaluation must be fair. Profiling personalizes exploration, not judgment.

---

### Output Constraint 3: **Signals Are Aggregated via Guarded Logic**

**Rule:**  
Signals may not be used directly. They must pass through Thinking Profiler, which applies decay, weighting, and pattern extraction.

**Forbidden:**
- Question Selector reading raw signal values
- Progress Narrator accessing signal data
- Guidance Composer using signals for hint calibration

**Enforcement:**  
Signals are visible only to Thinking Profiler. All other components access aggregated patterns, not raw signals.

---

## SECTION VIII: VERSIONING RULE

This framework is frozen as:

```json
{
  "signalFramework": "cognitive_thinking",
  "version": "1.0",
  "status": "frozen_for_mvp"
}
```

---

### Versioning Rule 1: **Explicit Version Bumps Required**

**Rule:**  
Any change to the signal set requires an explicit version increment.

**Version Types:**

- **Major Version (2.0):** Signal removed, signal fundamentally redefined
- **Minor Version (1.1):** Signal added, signal level definitions refined
- **Patch Version (1.0.1):** Evidence rules clarified, documentation improved

---

### Versioning Rule 2: **Migration Strategy Required**

**Rule:**  
If signal definitions change, a migration strategy must explain how old data is handled.

**Required:**
- How existing signal values are reinterpreted (if at all)
- Whether old data is grandfathered or recalculated
- How to query data across versions

---

### Versioning Rule 3: **Backward Compatibility Enforced**

**Rule:**  
New versions must not break queries or reports that depend on existing signal names.

**Allowed:**
- Adding new signals
- Refining level definitions with documentation updates

**Forbidden:**
- Renaming signals
- Removing signals
- Changing signal semantics without versioning

**Exception:**  
If a signal is found to be constitutionally misaligned (e.g., becomes evaluative), it may be deprecated with explicit justification and migration path.

---

## SECTION IX: SIGNAL EXTRACTION WORKFLOW

This section defines the abstract process of signal extraction (not implementation).

---

### Extraction Step 1: **Raw Interaction Capture**

**What Happens:**  
User response is captured immutably by Interaction Capture.

**Signal Role:**  
None. Signals are not extracted during capture.

---

### Extraction Step 2: **Intent Interpretation**

**What Happens:**  
Intent Interpreter parses user response.

**Signal Role:**  
None. Signals are not extracted during interpretation.

---

### Extraction Step 3: **Reasoning Decomposition**

**What Happens:**  
Reasoning Mapper creates step-by-step reasoning graph.

**Signal Role:**  
Reasoning graph is the **primary source** of signal evidence.

---

### Extraction Step 4: **Signal Extraction (Delayed)**

**What Happens:**  
After session ends, Thinking Profiler analyzes historical reasoning graphs and extracts signals.

**Signal Extraction Rules:**
- Signals are extracted from reasoning graphs, not raw input
- Evidence is quoted or referenced from user response
- Insufficient evidence is explicitly noted

**Critical:**  
Signal extraction is **not real-time**. It operates on historical data only.

---

### Extraction Step 5: **Signal Storage**

**What Happens:**  
Extracted signals are stored with evidence, timestamps, and scenario context.

**Storage Format (Conceptual):**
```json
{
  "sessionId": "abc123",
  "userId": "anonymous-xyz",
  "scenarioId": "sc-001",
  "signals": [
    {
      "name": "Ambiguity Handling",
      "level": "medium",
      "evidence": [
        "User stated: 'The problem doesn't specify X'",
        "User proceeded with reasoning despite gap"
      ],
      "context": {
        "ambiguityLevel": "high",
        "userMaturity": "beginner"
      }
    }
  ],
  "frameworkVersion": "1.0",
  "extractedAt": "2026-01-26T10:30:00Z"
}
```

---

### Extraction Step 6: **Aggregation by Thinking Profiler**

**What Happens:**  
Thinking Profiler reads multiple signal records over time and extracts behavioral patterns.

**Aggregation Rules:**
- Recent signals weighted more heavily
- Patterns require multiple instances
- Outliers are noted but do not dominate

**Output:**  
Behavioral patterns (non-categorical) used for question weighting.

---

## SECTION X: SIGNAL INTERPRETATION GUIDELINES

These guidelines govern how signals should be understood internally (never exposed to users).

---

### Interpretation Guideline 1: **Low is Not Bad**

**Rule:**  
A "low" signal level is not a deficiency.

**Why:**  
Signals are descriptive. "Low" means "this behavior was less present," not "the user failed."

**Example:**  
Low Clarification-Seeking may indicate confidence, decisiveness, or comfort with ambiguity.

---

### Interpretation Guideline 2: **High is Not Praise**

**Rule:**  
A "high" signal level is not an achievement.

**Why:**  
Signals are observational. "High" means "this behavior was more present," not "the user excelled."

**Example:**  
High Risk Awareness may indicate thoroughness or excessive caution.

---

### Interpretation Guideline 3: **Signals Are Tendencies, Not Traits**

**Rule:**  
Signals describe what the user **did**, not what the user **is**.

**Forbidden Language:**
- "User is a cautious thinker"
- "User is weak at assumption-making"
- "User is a structured reasoner"

**Allowed Language:**
- "User's recent interactions show caution-leaning behavior"
- "User's reasoning graphs often omit explicit assumptions"
- "User's responses exhibit structured organization"

**Rationale:**  
Behavioral tendencies can change. Traits imply permanence.

---

### Interpretation Guideline 4: **Context Always Matters**

**Rule:**  
No signal level is meaningful without context.

**Required Context:**
- Scenario complexity
- Ambiguity level
- User maturity
- Temporal trends (is this changing?)

**Example:**  
Low Ambiguity Handling in a highly ambiguous scenario with a beginner user is typical.  
Low Ambiguity Handling in a simple scenario with an advanced user is unusual.

---

## SECTION XI: PROHIBITED SIGNAL USES (COMPREHENSIVE)

This section consolidates all forbidden uses in one reference.

---

### Prohibition 1: **No Grading**

Signals must not contribute to academic scores, marks, or grades.

---

### Prohibition 2: **No Pass/Fail Determination**

Signals must not determine assessment outcomes.

---

### Prohibition 3: **No User Rankings**

Signals must not be used to compare users to each other.

---

### Prohibition 4: **No Certification Gating**

Signals must not determine eligibility for credentials.

---

### Prohibition 5: **No Direct Coaching**

Signals must not generate "you should" statements.

---

### Prohibition 6: **No Recommendations**

Signals must not produce "do this next" instructions for users.

---

### Prohibition 7: **No User Exposure**

Signals must not be displayed to users in any form.

---

### Prohibition 8: **No Real-Time Evaluation Influence**

Signals must not affect correctness checking or error localization.

---

### Prohibition 9: **No Real-Time Guidance Influence**

Signals must not affect hint generation or feedback phrasing.

---

### Prohibition 10: **No Labeling**

Signals must not be used to create user labels or categories.

---

## SECTION XII: FINAL DECLARATION (LOCK)

From this point forward:

- **No developer**
- **No AI agent**
- **No feature**
- **No stakeholder**

may reinterpret, overload, repurpose, or misuse these signals without breaking system integrity.

**Constitutional Protection:**  
Any use of cognitive signals that violates this framework is a **constitutional violation** and must be rejected.

**Enforcement:**  
All signal-related code must be reviewed against this document. Violations block deployment.

**Immutability:**  
This framework is frozen for MVP. Changes require:
- Explicit version bump
- Constitutional review
- Migration strategy
- Backward compatibility plan

---

**End of Cognitive Signal Framework**

---

## APPENDIX: SIGNAL EXTRACTION CHECKLIST

Before extracting signals from any interaction, verify:

- [ ] Interaction has completed (not real-time extraction)
- [ ] Reasoning graph is available
- [ ] Evidence can be quoted or referenced
- [ ] Scenario context is known (ambiguity level, complexity)
- [ ] User maturity is available (for contextualization)
- [ ] All seven signals are evaluated
- [ ] Insufficient evidence is explicitly noted where applicable
- [ ] No fabricated reasoning is used
- [ ] Signal levels are descriptive, not evaluative
- [ ] No labels or judgments are implied

If any answer is "no," signal extraction is not ready.

---

## APPENDIX: SIGNAL USAGE CHECKLIST

Before using signals for any purpose, verify:

- [ ] Purpose is NOT grading, ranking, certification, coaching, or recommendations
- [ ] Signals are aggregated via Thinking Profiler (not used raw)
- [ ] Signals influence question selection only, not evaluation or guidance
- [ ] Signals are interpreted with maturity context
- [ ] Signals are never exposed to users
- [ ] Usage aligns with constitutional principles

If any answer is "no," the usage violates this framework.

---

**Document Control:**  
This document is frozen for MVP and may only be amended through explicit versioning and constitutional review.

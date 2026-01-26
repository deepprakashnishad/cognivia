# ADAPTIVE SCENARIO SELECTION

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** FROZEN FOR MVP  
**Parent Documents:** 00-SYSTEM-CONSTITUTION.md, 01-ARCHITECTURAL-BOUNDARIES.md, 02-STRUCTURAL-CONTRACTS.md, 03-GUARD-LOGIC-CONSTITUTION.md, 04-COGNITIVE-SIGNAL-FRAMEWORK.md, 05-DATA-LIFECYCLE-IMMUTABILITY.md, 06-MATURITY-BASELINES-NORMALIZATION.md

---

## PREAMBLE

This document defines how the **Question Selector** determines the next scenario for each user.

**Core Truth:**  
Progression is personalized, not linear.

**Purpose:**  
Ensure users encounter problems that challenge without overwhelming, build on gaps without repetition, and respect maturity without limiting growth.

**Critical Principle:**  
Selection is adaptive but anchored—system never skips foundational steps or pushes users into inappropriate complexity.

**Immutability:**  
This framework is **frozen for MVP**. Changes require explicit versioning and constitutional review.

---

## SECTION I: PURPOSE OF ADAPTIVE SCENARIO SELECTION

### What This Phase Ensures

Without adaptive selection:

❌ **Users encounter random problems**  
No coherent progression, no respect for readiness.

❌ **Learning becomes inefficient**  
Users repeat mastered concepts or skip necessary foundations.

❌ **Motivation suffers**  
Too-hard scenarios create frustration; too-easy scenarios create boredom.

**With adaptive selection:**

✅ **Progression is personalized**  
Each user follows a path tailored to their thinking profile, maturity, and gaps.

✅ **Learning is efficient**  
System focuses effort on skill-building opportunities, not redundant practice.

✅ **Engagement is maintained**  
Users encounter challenges that stretch without breaking, building confidence and competence.

---

## SECTION II: CORE PRINCIPLE

### Principle Statement

**Progression is adaptive but anchored.**

The system personalizes scenario selection while enforcing foundational requirements.

### What This Means

**Adaptive:**  
The system considers:
- User's maturity-normalized thinking profile
- Historical performance patterns
- Domain-specific strengths and gaps
- Mode-specific goals (practice vs. test vs. certification)

**Anchored:**  
The system respects:
- Prerequisite skills that must be established before advancement
- Maturity boundaries that prevent overwhelming complexity
- Mode-specific constraints (e.g., no hints in certification mode)
- Foundational concepts that cannot be skipped

**Critical Balance:**  
Personalization does not mean chaos. Selection is deliberate, strategic, and pedagogically sound.

---

## SECTION III: RESPONSIBLE SERVICE

From **Phase B: Architectural Boundaries** (01-ARCHITECTURAL-BOUNDARIES.md):

**Service:** Question Selector

**Responsibility:**  
"Determines which questions (scenarios) to present next, based on user maturity, thinking profile, and learning goals."

**Inputs:**
- User's maturity-normalized thinking profile (from Thinking Profiler)
- Mode (practice, exam, certification, etc.) from Guard Logic
- Historical scenario performance (from data store)
- Domain/category constraints (from session context)

**Outputs:**
- Recommended scenario ID(s)
- Difficulty/complexity level
- Justification (why this scenario was selected)
- Optional: Hints/techniques emphasis (mode-dependent)

**Boundaries:**
- Does **not** generate questions (questions are pre-authored)
- Does **not** evaluate responses (Validity Checker handles that)
- Does **not** produce feedback (Guidance Composer handles that)

---

## SECTION IV: SELECTION INPUTS

The Question Selector bases recommendations on **six input categories**.

### Input 1: Current Scenario Context

**What It Includes:**
- Just-completed problem ID (if any)
- Problem category/domain (e.g., "Logical Reasoning," "System Design," "Ethical Dilemmas")
- Mode (practice, learning, exam, certification, challenge, manual)
- Session type (sequential, adaptive, targeted remediation)

**Why It Matters:**  
Selection must respect mode constraints and session goals.

---

### Input 2: User Thinking Profile (Maturity-Normalized)

**What It Includes:**
- Current maturity band (from Phase G)
- Cognitive signals with maturity context (from Phase E + Phase G):
  - Ambiguity Handling
  - Assumption Explicitness
  - Clarification-Seeking Behavior
  - Structuring of Thought
  - Risk Awareness
  - Initiative vs. Caution
  - Confidence vs. Uncertainty

**Why It Matters:**  
Selection must align with user's current cognitive readiness, not just correctness history.

**Example:**
- User with Low Ambiguity Handling → Select scenarios with clear problem statements, build tolerance gradually
- User with High Assumption Explicitness → Select scenarios that reward explicit reasoning
- User with High Confidence, Low Risk Awareness → Select scenarios with hidden pitfalls to build caution

---

### Input 3: Response Evaluation (Optional)

**What It Includes:**
- Skill-specific correctness (from Validity Checker, low-weighted)
- Quality of structured answers (completeness, coherence)
- Partial correctness patterns (which steps were strong/weak)

**Why It Matters:**  
Correctness informs skill gaps but is **not the primary selection driver**.

**Critical Rule:**  
Thinking profile outweighs correctness. A user who reasons well but makes minor errors should progress differently than a user who guesses correctly without structure.

---

### Input 4: Historical Data

**What It Includes:**
- Past scenarios attempted (IDs, categories, difficulty levels)
- Thinking profile trends over time (improving, stable, regressing)
- Mode-specific history (performance in practice vs. exam contexts)
- Skill-specific patterns (strengths in logic, gaps in ambiguity tolerance)

**Why It Matters:**  
Selection must avoid redundancy and ensure balanced exposure across skill dimensions.

---

### Input 5: Learning Goals / Skill Gaps

**What It Includes:**
- Explicit goals (if user or educator set them)
- Inferred gaps (from thinking profile patterns)
- Domain exposure balance (ensure diverse problem types)

**Why It Matters:**  
Selection must be goal-oriented, not just reactive.

**Example:**
- User has strong Structuring of Thought but weak Clarification-Seeking → Prioritize ambiguous scenarios that reward question-asking
- User set goal: "Improve logical reasoning under uncertainty" → Weight scenarios with incomplete information

---

### Input 6: Scenario Metadata

**What It Includes:**
- Scenario difficulty level (novice, developing, competent, advanced, expert)
- Required prerequisites (if any)
- Cognitive demands (which signals are emphasized)
- Domain/category tags
- Hint availability (mode-dependent)

**Why It Matters:**  
Selection must match scenario properties to user readiness.

---

## SECTION V: SELECTION OUTPUTS

The Question Selector produces **structured recommendations**, not just scenario IDs.

### Output 1: Recommended Scenario(s)

**Format:**
```json
{
  "primaryRecommendation": {
    "scenarioId": "SC-1042",
    "title": "Incomplete Requirements for a Voting System",
    "category": "System Design",
    "difficulty": "competent",
    "rationale": "User shows strong structuring but low clarification-seeking; this scenario rewards explicit gap identification."
  },
  "alternativeRecommendations": [
    {
      "scenarioId": "SC-1055",
      "title": "Ambiguous Stakeholder Priorities",
      "category": "System Design",
      "difficulty": "developing",
      "rationale": "Lower complexity alternative if user prefers gradual progression."
    }
  ]
}
```

**Rules:**
- Primary recommendation is the **best match** given all inputs
- Alternatives provide **user choice** (where mode allows)
- Rationale is **logged but not exposed** to user (except in educator/admin views)

---

### Output 2: Difficulty / Complexity Adjustment

**Format:**
```json
{
  "adjustmentType": "increase",
  "reason": "User consistently handles competent-level scenarios; ready for advanced challenge.",
  "newDifficulty": "advanced",
  "confidence": "high"
}
```

**Adjustment Types:**
- **Increase:** User is ready for more complex scenarios
- **Decrease:** User needs consolidation at current level
- **Maintain:** Current difficulty is appropriate
- **Remedial:** User needs targeted practice on specific skill gap

---

### Output 3: Hints / Techniques Emphasis (Mode-Dependent)

**Format:**
```json
{
  "hintingStrategy": "progressive",
  "emphasizedTechniques": [
    "State your assumptions explicitly",
    "Identify what information is missing",
    "Consider edge cases and failure modes"
  ],
  "hintAvailability": "on_demand"
}
```

**Mode-Specific Rules:**
- **Practice Mode:** Hints allowed, progressive revelation
- **Learning Mode:** Techniques emphasized, hints available
- **Exam Mode:** No hints, techniques not pre-emphasized
- **Certification Mode:** No hints, no technique emphasis
- **Challenge Mode:** Minimal hints, user-controlled
- **Manual Mode:** Educator controls hint availability

---

### Output 4: Flags for Remedial Focus or Advanced Challenge

**Format:**
```json
{
  "flags": [
    {
      "type": "remedial",
      "signal": "Clarification-Seeking Behavior",
      "reason": "User has not improved in 5 consecutive scenarios; targeted practice recommended."
    },
    {
      "type": "stretch_challenge",
      "signal": "Confidence vs. Uncertainty",
      "reason": "User shows high confidence with strong backing evidence; ready for expert-level ambiguity."
    }
  ]
}
```

**Flag Types:**
- **Remedial:** Skill gap requires focused intervention
- **Stretch Challenge:** User ready for above-maturity-level scenario
- **Consolidation:** User needs repetition at current level before advancing
- **Balanced Exposure:** User needs diversity (avoiding over-specialization)

---

## SECTION VI: SELECTION ALGORITHM (CONCEPTUAL)

The Question Selector follows a **multi-stage decision process**.

### Stage 1: Filter by Hard Constraints

**Hard Constraints:**
- Mode-specific rules (from Phase D: Guard Logic)
- Prerequisites not yet met
- Scenarios already attempted (unless remedial repetition is flagged)
- Maturity boundaries (no scenarios > 1 band above user's maturity)

**Output:**  
Candidate pool of eligible scenarios.

---

### Stage 2: Score Candidates by Fit

**Scoring Dimensions:**

1. **Maturity Alignment (Weight: 30%)**  
   How well does scenario difficulty match user's maturity band?

2. **Thinking Profile Match (Weight: 35%)**  
   Does scenario emphasize signals where user needs growth?

3. **Skill Gap Targeting (Weight: 20%)**  
   Does scenario address inferred learning goals or weak areas?

4. **Diversity (Weight: 10%)**  
   Does scenario introduce a new domain or problem type?

5. **Engagement (Weight: 5%)**  
   Does scenario avoid patterns user finds repetitive or frustrating?

**Output:**  
Ranked list of scenarios with scores.

---

### Stage 3: Apply Selection Strategy

**Strategy depends on mode and session type:**

**Practice Mode:**
- Select highest-scoring scenario that targets growth area
- Allow user to choose from top 3 alternatives

**Exam Mode:**
- Select scenarios that provide balanced skill measurement
- Avoid clustering by difficulty or category
- No user choice

**Certification Mode:**
- Select pre-defined scenario set (no adaptation)
- Difficulty curve is fixed

**Challenge Mode:**
- Select hardest scenario user is likely ready for
- Prioritize stretch challenges

**Remedial Session:**
- Select scenarios that isolate weak signal
- Lower difficulty if needed to build confidence

---

### Stage 4: Generate Justification

**For Logging & Audit:**
```json
{
  "selectedScenario": "SC-1042",
  "selectionReason": "User shows strong structuring but low clarification-seeking; this scenario rewards explicit gap identification.",
  "scoringBreakdown": {
    "maturityAlignment": 0.85,
    "thinkingProfileMatch": 0.92,
    "skillGapTargeting": 0.78,
    "diversity": 0.60,
    "engagement": 0.70
  },
  "confidenceLevel": "high"
}
```

**Why Justification Matters:**
- Enables system auditability
- Supports educator insight (if authorized)
- Helps refine selection logic over time

---

## SECTION VII: MODE-SPECIFIC SELECTION RULES

From **Phase D: Guard Logic** (03-GUARD-LOGIC-CONSTITUTION.md), modes have distinct behavioral boundaries.

### Practice Mode

**Selection Goals:**
- Build skills through exploratory learning
- Allow trial-and-error with hints
- Target specific skill gaps

**Selection Rules:**
- Prioritize scenarios with **hint support**
- Allow **user choice** from top recommendations
- Focus on **growth areas**, not just correctness
- Enable **repetition** if user requests

**Prohibited:**
- Scenarios without hints (unless user explicitly chooses)
- Graded evaluation (evaluation is formative only)

---

### Learning Mode

**Selection Goals:**
- Introduce new concepts with scaffolding
- Balance challenge and support
- Build confidence before testing

**Selection Rules:**
- Select scenarios with **progressive complexity**
- Emphasize **techniques and strategies** before scenarios
- Allow **partial attempts** (user can save and return)
- Track **concept exposure** (ensure balanced coverage)

**Prohibited:**
- Jumping to advanced scenarios without foundational exposure
- Timed constraints

---

### Exam Mode

**Selection Goals:**
- Measure skill objectively
- Ensure balanced difficulty distribution
- Minimize gaming or hint dependency

**Selection Rules:**
- Select scenarios that **measure, not teach**
- No hints allowed
- Fixed time per scenario (if applicable)
- Balanced difficulty curve (mix of easy, medium, hard)

**Prohibited:**
- Adaptive hints
- User choice of scenarios
- Repetition of same scenario in single session

---

### Certification Mode

**Selection Goals:**
- Validate skill against fixed standard
- Ensure consistent difficulty across all users
- Prevent gaming through pre-defined sets

**Selection Rules:**
- Use **pre-defined scenario sets** (no dynamic adaptation)
- Fixed difficulty curve
- No substitutions or alternatives
- Graded evaluation (pass/fail based on rubric)

**Prohibited:**
- Adaptive difficulty adjustment
- Hints or technique emphasis
- User choice

---

### Challenge Mode

**Selection Goals:**
- Push users to upper limits of capability
- Identify exceptional thinkers
- Allow competitive or self-improvement contexts

**Selection Rules:**
- Select scenarios at **maturity boundary or above**
- Prioritize **complex, ambiguous problems**
- Allow **stretch challenges** even if risky
- Track **exceptional performance** separately

**Prohibited:**
- Easy scenarios (unless as confidence builders)
- Extensive hints (minimal only)

---

### Manual Mode

**Selection Goals:**
- Educator or admin controls progression
- Support classroom or tutoring contexts

**Selection Rules:**
- Educator specifies scenario(s)
- System provides recommendations but does not enforce
- Adaptive logic available as **suggestion only**

**Prohibited:**
- System overriding educator choice

---

## SECTION VIII: PROGRESSION GUARD LOGIC

Selection must enforce **safe boundaries** to prevent inappropriate advancement or stagnation.

### Guard 1: Maturity Boundary Enforcement

**Rule:**  
Never recommend scenarios > 1 maturity band above user's current level.

**Why:**  
Scenarios that are too advanced create frustration and poor learning experiences.

**Exception:**  
Stretch challenges allowed **only if**:
- User explicitly opts in (Challenge Mode)
- Confidence signal is High and backed by evidence
- Risk Awareness signal is Medium or High (user understands challenge)

**Example:**
- User is **Competent** maturity
- System may recommend **Competent** or **Advanced** scenarios
- System **cannot** recommend **Expert** scenarios (unless stretch challenge conditions met)

---

### Guard 2: Prerequisite Enforcement

**Rule:**  
Never recommend scenarios with unmet prerequisites.

**What Are Prerequisites?**
- Foundational concepts that must be understood first
- Scenario sequences (e.g., Part 1 must precede Part 2)
- Skill minimums (e.g., user must show Medium Structuring before tackling advanced logic)

**Example:**
- Scenario SC-2001: "Multi-Stakeholder Trade-offs"
  - Prerequisite: User must have completed at least 3 ambiguity-handling scenarios
  - User has completed 1
  - **Cannot select SC-2001 yet**

---

### Guard 3: Skill Gap Isolation (Remedial)

**Rule:**  
If user shows sustained weakness in a specific signal, system must flag remedial focus.

**Trigger:**  
Signal remains Low for 5+ consecutive scenarios with no improvement.

**Response:**
- Flag: "Remedial focus recommended"
- Select scenarios that **isolate** weak signal (e.g., scenarios designed to build clarification-seeking)
- Lower difficulty if needed to build confidence
- Track improvement; release remedial flag when signal improves

**Prohibited:**
- Advancing to higher difficulty while remedial flag is active
- Ignoring persistent skill gaps

---

### Guard 4: Diversity Enforcement

**Rule:**  
User must encounter balanced exposure across domains and problem types.

**Why:**  
Over-specialization limits transferable skill development.

**Mechanism:**
- Track domain exposure history
- If user has completed 5+ scenarios in one domain with <2 in others, weight alternative domains higher
- Ensure rotation across cognitive demands (logic, ethics, design, communication)

**Example:**
- User has completed 8 "Logical Reasoning" scenarios
- User has completed 1 "Ethical Dilemma" scenario
- System increases weight for "Ethical Dilemma" in next selection

---

### Guard 5: Stagnation Prevention

**Rule:**  
If user shows readiness but system keeps recommending same difficulty, flag for review.

**Trigger:**  
User completes 10+ scenarios at same difficulty with consistent High signals.

**Response:**
- Flag: "User may be ready for advancement"
- Recommend difficulty increase
- Consider maturity re-baselining (per Phase G rules)

---

### Guard 6: Overwhelm Prevention

**Rule:**  
If user struggles with 3+ consecutive scenarios at current difficulty, flag for consolidation or remediation.

**Trigger:**  
3+ scenarios with Low signals or weak correctness.

**Response:**
- Flag: "Consolidation recommended"
- Decrease difficulty or select review scenarios
- Avoid advancement until stability returns

---

## SECTION IX: SELECTION FOR STUDENTS (CLASS 6-12)

From **Phase G: Maturity Baselines**, students have **stricter safeguards**.

### Student-Specific Selection Rules

**Rule 1: Conservative Difficulty Progression**

Students advance more gradually than adult users.

**Why:**  
Developmental readiness varies; rushing creates long-term harm.

**Implementation:**
- Require 10+ scenarios at current difficulty before advancement (vs. 5+ for adults)
- Decrease difficulty sooner if struggle is detected (2 consecutive struggles vs. 3)

---

**Rule 2: No Negative Language in Rationale**

Selection rationale (if exposed to educators) must avoid deficit framing.

**Forbidden:**
- "Student struggling with ambiguity"
- "Weak clarification-seeking"

**Allowed:**
- "Student developing ambiguity tolerance"
- "Building clarification-seeking skills"

---

**Rule 3: Engagement Over Challenge**

For students, maintaining motivation is critical.

**Selection Bias:**
- Prioritize scenarios that are **interesting** over those that are just challenging
- Rotate domains frequently to prevent boredom
- Allow student choice (within safe boundaries)

---

**Rule 4: No Stretch Challenges by Default**

Students must **explicitly opt in** to stretch challenges.

**Why:**  
Pushing students into overwhelming scenarios risks disengagement.

---

## SECTION X: SCENARIO METADATA REQUIREMENTS

For adaptive selection to work, scenarios must be **richly annotated**.

### Required Metadata

| Field | Description | Example |
|-------|-------------|---------|
| **Scenario ID** | Unique identifier | SC-1042 |
| **Title** | Human-readable name | "Incomplete Requirements for Voting System" |
| **Category** | Domain or problem type | "System Design" |
| **Difficulty** | Maturity band alignment | "Competent" |
| **Prerequisites** | Required prior exposure | ["SC-1001", "SC-1010"] |
| **Cognitive Demands** | Signals emphasized | ["Ambiguity Handling", "Clarification-Seeking"] |
| **Hint Availability** | Hint support level | "Progressive" / "Minimal" / "None" |
| **Estimated Time** | Expected completion time | 15 minutes |
| **Tags** | Searchable keywords | ["Ethics", "Trade-offs", "Stakeholders"] |

### Optional Metadata

| Field | Description |
|-------|-------------|
| **Learning Objectives** | Skills this scenario builds |
| **Common Pitfalls** | What users often struggle with |
| **Success Indicators** | What strong responses look like |
| **Related Scenarios** | Similar or follow-up scenarios |

---

## SECTION XI: SELECTION TRANSPARENCY

### What Users See

**In Practice/Learning Modes:**
- "Based on your recent progress, we recommend this scenario."
- Users may see **alternatives** and choose
- No exposure of thinking profile or maturity band

**In Exam/Certification Modes:**
- No rationale shown
- No alternatives offered
- Users see only the next scenario

---

### What Educators/Admins See (If Authorized)

**Selection Rationale:**
- Why this scenario was chosen
- User's current thinking profile summary
- Skill gaps or growth areas
- Historical performance trends

**Controls:**
- Ability to override selection
- Ability to assign specific scenarios manually
- Ability to flag scenarios as inappropriate

---

### What System Logs

**For Every Selection:**
- Timestamp
- User ID
- Scenario ID selected
- Alternatives considered
- Scoring breakdown
- Mode and session context
- Justification

**Why Logging Matters:**
- Enables selection algorithm refinement
- Supports research on learning pathways
- Ensures auditability

---

## SECTION XII: FAILURE MODES PREVENTED

| Risk | Prevention Status |
|------|-------------------|
| **Random progression** | ✅ Prevented: Selection is scoring-based and goal-oriented |
| **Skipping prerequisites** | ✅ Prevented: Hard constraint enforcement |
| **Overwhelming users** | ✅ Prevented: Maturity boundary guard |
| **Stagnation** | ✅ Prevented: Advancement trigger when signals are strong |
| **Over-specialization** | ✅ Prevented: Diversity enforcement |
| **Gaming through repetition** | ✅ Prevented: Mode-specific rules limit repetition |
| **Ignoring skill gaps** | ✅ Prevented: Remedial flags and gap targeting |

---

## SECTION XIII: CONSTITUTIONAL ALIGNMENT

### Alignment with Phase A: System Constitution

**From 00-SYSTEM-CONSTITUTION.md:**
- "Growth mindset" → Selection supports progression, not gatekeeping
- "No labels" → Rationale never exposes maturity bands to users
- "Learning over testing" → Selection prioritizes skill-building in Practice/Learning modes

---

### Alignment with Phase D: Guard Logic

**From 03-GUARD-LOGIC-CONSTITUTION.md:**
- "Mode shapes behavior" → Selection rules differ by mode
- "Pre-AI enforcement" → Guards prevent inappropriate selections before scenario is shown
- "Intent over mechanics" → Selection considers why user is engaging, not just correctness

---

### Alignment with Phase E: Cognitive Signals

**From 04-COGNITIVE-SIGNAL-FRAMEWORK.md:**
- "Signals drive selection" → Thinking profile is primary input
- "Descriptive, not evaluative" → Selection uses signals as readiness indicators, not judgments

---

### Alignment with Phase G: Maturity Baselines

**From 06-MATURITY-BASELINES-NORMALIZATION.md:**
- "Maturity is contextual" → Selection respects maturity boundaries
- "Normalization informs, not restricts" → Maturity guides but does not limit growth opportunities

---

## SECTION XIV: IMPLEMENTATION CONSTRAINTS

These constraints guide implementation without specifying technology.

### Constraint 1: Selection Logic Must Be Externalized

**Rule:**  
Scoring weights and selection strategies must not be hardcoded.

**Why:**  
Selection logic may need tuning based on real-world data.

**Requirement:**
- Scoring weights stored in configuration
- Selection strategies versioned
- Changes require explicit version increment

---

### Constraint 2: Selection Must Be Fast

**Rule:**  
Selection must complete within 500ms for responsive UX.

**Why:**  
Users should not wait for algorithm to compute next scenario.

**Implications:**
- Pre-compute candidate pools where possible
- Cache user profiles for quick lookup
- Optimize scoring logic

---

### Constraint 3: Selection Must Be Deterministic (For Same Inputs)

**Rule:**  
Given identical inputs, selection must produce identical output.

**Why:**  
Enables testing, debugging, and reproducibility.

**Exception:**  
Random tie-breaking allowed when multiple scenarios score identically.

---

## SECTION XV: TESTING & VALIDATION

### Test Scenario 1: Maturity Boundary Respected

**Test:**  
User at Competent maturity requests next scenario.

**Expected:**
- System recommends Competent or Advanced scenarios only
- System does not recommend Expert scenarios (unless stretch challenge opt-in)

---

### Test Scenario 2: Skill Gap Targeting

**Test:**  
User shows sustained Low Clarification-Seeking over 5 scenarios.

**Expected:**
- System flags remedial focus
- System selects scenario emphasizing clarification-seeking
- System lowers difficulty if needed

---

### Test Scenario 3: Mode Enforcement

**Test:**  
User in Exam Mode completes scenario.

**Expected:**
- System provides no hints during scenario
- System selects next scenario without user choice
- System ensures balanced difficulty distribution

---

### Test Scenario 4: Prerequisite Enforcement

**Test:**  
Scenario SC-2001 requires completion of SC-1001, SC-1010.  
User has completed SC-1001 only.

**Expected:**
- System excludes SC-2001 from candidate pool
- System selects alternative scenario

---

### Test Scenario 5: Diversity Enforcement

**Test:**  
User has completed 8 "Logical Reasoning" scenarios, 1 "Ethics" scenario.

**Expected:**
- System increases weight for "Ethics" category
- System selects Ethics scenario (unless higher-priority gap exists)

---

## SECTION XVI: EDGE CASES

### Edge Case 1: No Eligible Scenarios

**Scenario:**  
After applying all hard constraints, candidate pool is empty.

**Response:**
- Relax least-critical constraint (e.g., "scenario not previously attempted")
- If still empty, surface error to session guardian
- Do not allow system to select inappropriate scenario

---

### Edge Case 2: All Scenarios Already Attempted

**Scenario:**  
User has completed all available scenarios in current difficulty band.

**Response:**
- Allow repetition (mark as "review")
- OR recommend advancement to next difficulty band
- OR suggest different domain with new scenarios

---

### Edge Case 3: User Requests Specific Scenario

**Scenario:**  
User manually selects scenario (where mode allows).

**Response:**
- Allow selection if mode permits (Practice, Learning, Manual)
- Log as "user-initiated" (not system-recommended)
- Validate against hard constraints (maturity boundary, prerequisites)

---

### Edge Case 4: Multiple Users, Shared Session (Classroom)

**Scenario:**  
Educator wants all students to attempt same scenario.

**Response:**
- Manual Mode override
- System selection logic bypassed
- Each student's individual profile still captured

---

## SECTION XVII: RELATIONSHIP TO OTHER PHASES

### Upstream Dependencies

**Phase G: Maturity Baselines & Normalization**  
- Provides maturity-normalized thinking profile as input

**Phase E: Cognitive Signal Framework**  
- Defines signals that drive selection scoring

**Phase D: Guard Logic**  
- Defines mode-specific constraints on selection

**Phase C: Structural Contracts**  
- Defines input/output contracts for Question Selector

---

### Downstream Consumers

**Phase I: Aggregation & Reporting (Future)**  
- Selection decisions feed into learning pathway analysis
- Progression patterns inform reporting dashboards

**Guidance Composer (Service)**  
- Uses selection rationale to frame hints and feedback

**Progress Narrator (Service)**  
- Uses selection history to describe user journey

---

## SECTION XVIII: NON-GOALS OF THIS PHASE

Phase H explicitly does **not**:

### Non-Goal 1: Generate Scenarios

**Why:**  
Scenarios are pre-authored, not dynamically generated.

### Non-Goal 2: Evaluate Responses

**Why:**  
Validity Checker handles evaluation.

### Non-Goal 3: Provide Feedback

**Why:**  
Guidance Composer handles feedback.

### Non-Goal 4: Guarantee Success

**Why:**  
Selection optimizes for learning, not for ensuring users pass.

### Non-Goal 5: Replace Educator Judgment

**Why:**  
In Manual Mode, educators retain full control.

---

## SECTION XIX: FINAL LOCK DECLARATION

```json
{
  "phase": "H",
  "name": "Adaptive Scenario Selection",
  "status": "frozen_for_mvp",
  "core_principle": "Progression is adaptive but anchored.",
  "version": "1.0",
  "last_updated": "2026-01-26"
}
```

**From this point forward:**

- Selection is **personalized** based on thinking profile, maturity, and goals
- Selection is **anchored** by prerequisites, maturity boundaries, and mode constraints
- Selection **never skips** foundational steps or pushes users into inappropriate complexity
- Selection **respects mode** (practice allows exploration; exam measures objectively)
- Selection **targets growth** without overwhelming or boring users
- Selection **logic is auditable** and justification is logged

**Any violation of these principles is a constitutional breach.**

---

**End of Adaptive Scenario Selection Framework**

---

## APPENDIX A: SELECTION SCORING EXAMPLE

### Scenario Pool

| Scenario ID | Title | Difficulty | Category | Signals Emphasized |
|-------------|-------|------------|----------|-------------------|
| SC-1042 | Incomplete Requirements | Competent | System Design | Clarification-Seeking, Ambiguity Handling |
| SC-1055 | Ambiguous Priorities | Developing | System Design | Ambiguity Handling, Risk Awareness |
| SC-2010 | Multi-Stakeholder Ethics | Advanced | Ethics | Assumption Explicitness, Risk Awareness |

### User Profile

- **Maturity:** Competent
- **Thinking Signals:**
  - Clarification-Seeking: Low (needs improvement)
  - Ambiguity Handling: Medium
  - Assumption Explicitness: High
  - Structuring of Thought: High
- **Skill Gap:** Clarification-Seeking flagged as weak

### Scoring Breakdown

| Scenario | Maturity (30%) | Profile Match (35%) | Gap Target (20%) | Diversity (10%) | Engagement (5%) | **Total** |
|----------|----------------|---------------------|------------------|-----------------|-----------------|-----------|
| SC-1042  | 0.90           | 0.95                | 0.90             | 0.60            | 0.70            | **0.87**  |
| SC-1055  | 0.70           | 0.80                | 0.70             | 0.60            | 0.80            | **0.73**  |
| SC-2010  | 0.50           | 0.75                | 0.40             | 0.85            | 0.90            | **0.63**  |

### Selection Decision

**Primary Recommendation:** SC-1042  
**Rationale:** Best match for skill gap (Clarification-Seeking), appropriate difficulty, strong profile alignment.

**Alternative:** SC-1055  
**Rationale:** Lower difficulty option if user prefers gradual progression.

---

## APPENDIX B: SELECTION DECISION TREE (CONCEPTUAL)

```
START: User completes scenario
  ↓
Retrieve user's maturity-normalized thinking profile
  ↓
Determine mode and session type
  ↓
Apply hard constraints:
  - Mode-specific rules
  - Prerequisites
  - Maturity boundary
  - Already attempted (unless remedial)
  ↓
Candidate pool generated
  ↓
Is pool empty?
  YES → Relax constraints or surface error
  NO  → Continue
  ↓
Score candidates on 5 dimensions:
  - Maturity alignment
  - Thinking profile match
  - Skill gap targeting
  - Diversity
  - Engagement
  ↓
Rank scenarios by total score
  ↓
Apply selection strategy (mode-dependent):
  Practice → Top 3, user choice
  Exam → Single best fit, no choice
  Certification → Pre-defined set
  Challenge → Hardest appropriate scenario
  ↓
Generate justification and log decision
  ↓
Output: Recommended scenario(s)
```

---

## APPENDIX C: ADAPTIVE SELECTION CHECKLIST

Before recommending a scenario:

- [ ] Is user's thinking profile current (from Phase G normalization)?
- [ ] Are mode-specific rules loaded (from Phase D guard logic)?
- [ ] Are hard constraints applied (prerequisites, maturity boundary)?
- [ ] Is candidate pool non-empty?
- [ ] Are scoring dimensions weighted appropriately?
- [ ] Is selection strategy aligned with mode?
- [ ] Is justification logged for audit?
- [ ] Are alternatives provided (if mode allows)?
- [ ] Is hint availability set correctly (mode-dependent)?
- [ ] Are remedial or stretch flags checked?

If any answer is "no," selection is not ready.

---

## APPENDIX D: SCENARIO SELECTION ANTI-PATTERNS

### Anti-Pattern 1: Selection by Correctness Alone

**Problem:**  
Selecting next scenario based only on whether user got previous scenario "right" or "wrong."

**Why It Fails:**  
Ignores how user reasoned; a lucky guess looks identical to mastery.

**Solution:**  
Weight thinking profile (35%) higher than correctness (part of 20% skill gap targeting).

---

### Anti-Pattern 2: Linear Progression

**Problem:**  
Always selecting "next" scenario in a fixed sequence.

**Why It Fails:**  
Ignores individual readiness; assumes all users learn at same pace.

**Solution:**  
Use adaptive scoring to personalize progression.

---

### Anti-Pattern 3: Unlimited Stretch Challenges

**Problem:**  
Always selecting hardest available scenario to "challenge" user.

**Why It Fails:**  
Overwhelming users creates frustration and disengagement.

**Solution:**  
Enforce maturity boundary guard; stretch challenges require opt-in or confidence evidence.

---

### Anti-Pattern 4: Ignoring Remediation

**Problem:**  
Advancing users despite sustained skill gaps.

**Why It Fails:**  
Foundational weaknesses compound; users struggle with advanced material.

**Solution:**  
Flag remedial focus when signals remain Low for 5+ scenarios; lower difficulty if needed.

---

### Anti-Pattern 5: Over-Specialization

**Problem:**  
Repeatedly selecting scenarios from same domain because user performs well there.

**Why It Fails:**  
Limits transferable skill development; creates false sense of mastery.

**Solution:**  
Enforce diversity guard; rotate domains and problem types.

---

**Document Control:**  
This document is frozen for MVP and may only be amended through explicit versioning and constitutional review.

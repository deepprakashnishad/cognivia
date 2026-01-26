# AGGREGATION & REPORTING

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** FROZEN FOR MVP  
**Parent Documents:** 00-SYSTEM-CONSTITUTION.md, 01-ARCHITECTURAL-BOUNDARIES.md, 02-STRUCTURAL-CONTRACTS.md, 03-GUARD-LOGIC-CONSTITUTION.md, 04-COGNITIVE-SIGNAL-FRAMEWORK.md, 05-DATA-LIFECYCLE-IMMUTABILITY.md, 06-MATURITY-BASELINES-NORMALIZATION.md, 07-ADAPTIVE-SCENARIO-SELECTION.md

---

## PREAMBLE

This document defines how the **Progress Narrator** aggregates data and generates reports for different stakeholders.

**Core Truth:**  
The same data tells different stories to different audiences.

**Purpose:**  
Transform raw signals, evaluations, and progression history into meaningful narratives that inform without overwhelming, guide without judging, and respect mode-specific boundaries.

**Critical Principle:**  
Reporting is interpretive storytelling, not data dumping.

**Immutability:**  
This framework is **frozen for MVP**. Changes require explicit versioning and constitutional review.

---

## SECTION I: PURPOSE OF AGGREGATION & REPORTING

### What This Phase Ensures

Without structured reporting:

❌ **Data remains opaque**  
Raw signals and evaluations are meaningless without interpretation.

❌ **Stakeholders get wrong information**  
Students see technical details they shouldn't; educators miss insights they need.

❌ **Mode boundaries are violated**  
Exam feedback leaks hints; practice mode shows grades.

**With structured reporting:**

✅ **Data becomes insight**  
Signals are aggregated into meaningful patterns and narratives.

✅ **Stakeholders get appropriate information**  
Each audience sees what they need, nothing more.

✅ **Mode boundaries are preserved**  
Reporting adapts to context; no leakage across boundaries.

---

## SECTION II: CORE PRINCIPLE

### Principle Statement

**The same data tells different stories to different audiences.**

Reporting is not about showing everything—it's about showing the **right things** to the **right people** at the **right time**.

### What This Means

**Same Underlying Data:**
- User's thinking profile signals
- Response evaluation results
- Scenario progression history
- Maturity-normalized interpretations

**Different Narratives:**

**For Students (Practice Mode):**
- "You showed strong structuring in your reasoning. Consider being more explicit about assumptions next time."

**For Educators:**
- "Student exhibits High Structuring of Thought (consistent across 8 scenarios). Low Assumption Explicitness flagged for targeted practice."

**For System Analytics:**
```json
{
  "userId": "U-1042",
  "signals": {
    "structuringOfThought": {"level": "high", "trend": "stable"},
    "assumptionExplicitness": {"level": "low", "trend": "declining"}
  }
}
```

**Critical Distinction:**  
Same truth, different framing.

---

## SECTION III: RESPONSIBLE SERVICE

From **Phase B: Architectural Boundaries** (01-ARCHITECTURAL-BOUNDARIES.md):

**Service:** Progress Narrator

**Responsibility:**  
"Aggregates all outputs (profile, evaluation, reasoning graph) into coherent reports for different stakeholders (students, educators, admins)."

**Inputs:**
- Maturity-normalized thinking profile (from Thinking Profiler via Phase G)
- Response evaluation results (from Validity Checker, optional/low-weighted)
- Scenario progression data (from Question Selector)
- User context (mode, maturity, session type)
- Historical trends (from data store)

**Outputs:**
- User-facing narrative (mode-aware, interpretive)
- Educator/admin report (comprehensive, actionable)
- Machine-readable JSON (for APIs, dashboards, analytics)

**Boundaries:**
- Does **not** generate profiles (Thinking Profiler handles that)
- Does **not** evaluate responses (Validity Checker handles that)
- Does **not** select scenarios (Question Selector handles that)
- Does **not** modify historical data (Phase F immutability preserved)

---

## SECTION IV: AGGREGATION INPUTS

The Progress Narrator consolidates data from **six sources**.

### Input 1: Thinking Profile Output (Layer 4)

**What It Includes:**
- Cognitive signals with levels (Low/Medium/High) and evidence
- Maturity-normalized interpretations (from Phase G)
- Signal trends over time (improving, stable, declining)
- Confidence levels (how certain is the profile?)

**Example:**
```json
{
  "signal": "Clarification-Seeking Behavior",
  "level": "low",
  "trend": "stable",
  "evidence": ["User did not ask questions despite ambiguity"],
  "maturityContext": {
    "band": "developing",
    "interpretation": "below_typical",
    "note": "Low clarification-seeking is below typical for Developing users."
  }
}
```

---

### Input 2: Response Evaluation Output (Layer 3, Optional)

**What It Includes:**
- Skill-specific correctness scores (low-weighted)
- Partial correctness patterns (which steps were strong/weak)
- Quality of structured answers (completeness, coherence)
- Time spent, attempt count

**Example:**
```json
{
  "scenarioId": "SC-1042",
  "skillScores": {
    "logic": 0.85,
    "communication": 0.70,
    "completeness": 0.60
  },
  "partialCorrectness": {
    "step1": "correct",
    "step2": "partially_correct",
    "step3": "incorrect"
  },
  "timeSpent": "18 minutes",
  "attempts": 2
}
```

**Critical Rule:**  
Correctness is **context**, not conclusion. Reporting emphasizes **how user thought**, not just whether they were right.

---

### Input 3: Scenario Progression Data

**What It Includes:**
- Scenarios attempted (IDs, titles, categories, difficulty levels)
- Selection rationale (why each scenario was chosen)
- Success/struggle patterns (where user excels, where they need support)
- Diversity metrics (domain coverage, problem-type balance)

**Example:**
```json
{
  "scenariosAttempted": 12,
  "categoriesExplored": ["System Design", "Ethics", "Logical Reasoning"],
  "difficultyDistribution": {
    "novice": 2,
    "developing": 5,
    "competent": 5
  },
  "successPatterns": ["Strong in structured logic", "Struggles with ambiguous ethics"],
  "nextRecommendation": "SC-2010 (Ethics, Advanced)"
}
```

---

### Input 4: Techniques / Approaches Attempted

**What It Includes:**
- Strategies user employed (e.g., "stated assumptions," "drew diagrams," "asked clarifying questions")
- Hint usage (which hints were requested, how they were applied)
- Self-correction patterns (did user revise reasoning?)

**Example:**
```json
{
  "techniques": [
    "Explicitly stated assumptions",
    "Requested clarifying hint on stakeholder priorities",
    "Revised initial approach after considering edge cases"
  ],
  "hintUsage": {
    "hintsRequested": 2,
    "hintsApplied": 1,
    "selfCorrectedAfterHint": true
  }
}
```

---

### Input 5: User Context

**What It Includes:**
- Current mode (practice, learning, exam, certification, challenge, manual)
- Maturity band (from Phase G)
- Session type (adaptive, sequential, remedial, stretch challenge)
- Historical context (is this user's first session or 50th?)

**Why It Matters:**  
Reporting must adapt to user's current goals and stage.

---

### Input 6: Historical Trends (Time-Series)

**What It Includes:**
- Signal evolution over time (are signals improving, stable, declining?)
- Maturity progression (has user been re-baselined?)
- Scenario difficulty progression (is user advancing or stagnating?)
- Engagement patterns (session frequency, completion rates)

**Example:**
```json
{
  "signalTrends": {
    "clarificationSeeking": {"week1": "low", "week2": "low", "week3": "medium"},
    "structuringOfThought": {"week1": "medium", "week2": "high", "week3": "high"}
  },
  "maturityProgression": [
    {"date": "2026-01-01", "band": "novice"},
    {"date": "2026-01-15", "band": "developing"}
  ]
}
```

---

## SECTION V: AGGREGATION OUTPUTS

The Progress Narrator produces **three output types**, each tailored to its audience.

### Output 1: User-Facing Narrative

**Purpose:**  
Help users understand their thinking approach and growth areas **without exposing raw scores or technical details**.

**Characteristics:**
- **Interpretive:** Explains what signals mean in plain language
- **Encouraging:** Frames growth areas positively
- **Actionable:** Suggests concrete next steps
- **Mode-Aware:** Adapts tone and content to mode

**Example (Practice Mode):**
```
Your Thinking Approach:

You consistently structure your reasoning clearly, breaking problems into 
manageable steps. This is a real strength—keep it up!

One area to explore: When facing ambiguous problems, try asking clarifying 
questions before diving in. This can help you avoid assumptions that might 
not hold.

What to try next:
- Identify what information is missing before proposing a solution
- State your assumptions explicitly so you can test them later
```

**Example (Exam Mode):**
```
Performance Summary:

You demonstrated strong logical structuring across all scenarios. 
Your reasoning was clear and well-organized.

Areas for continued development include handling ambiguity and 
identifying risks in complex scenarios.
```

**Prohibited in User-Facing Narrative:**
- Raw signal levels ("Your Clarification-Seeking is Low")
- Maturity band labels ("You are a Developing user")
- Numeric scores or percentiles
- Comparisons to other users
- Technical jargon from internal framework

---

### Output 2: Educator / Admin Report

**Purpose:**  
Provide educators with **comprehensive, actionable insights** to guide instruction and intervention.

**Characteristics:**
- **Detailed:** Includes signal levels, trends, and evidence
- **Diagnostic:** Highlights gaps, strengths, and patterns
- **Contextual:** Shows maturity-normalized interpretation
- **Actionable:** Recommends interventions or adjustments

**Example:**
```
Student Profile Summary
User ID: U-1042
Maturity Band: Developing
Session Count: 12 (Practice Mode)

Thinking Signals:
  ✓ Structuring of Thought: HIGH (consistent across 10/12 scenarios)
    - Evidence: Clear problem decomposition, logical flow
    - Interpretation: Above typical for Developing maturity

  ⚠ Clarification-Seeking Behavior: LOW (stable over 8 scenarios)
    - Evidence: User rarely asks questions despite ambiguity
    - Interpretation: Below typical for Developing maturity
    - Recommendation: Assign scenarios with explicit ambiguity that reward 
                      question-asking (e.g., SC-1055, SC-2010)

  • Ambiguity Handling: MEDIUM (improving trend)
    - Evidence: User notes missing information, proceeds with caveats
    - Interpretation: Typical for Developing maturity

Scenario Progression:
  - 12 scenarios attempted (2 Novice, 5 Developing, 5 Competent)
  - Strong performance in System Design, struggles with Ethics
  - Next recommendation: SC-2010 (Ethics, Advanced - stretch challenge)

Suggested Interventions:
  1. Targeted practice on clarification-seeking (remedial flag active)
  2. Continue advancing difficulty in System Design (strength area)
  3. Introduce more Ethics scenarios to build domain exposure
```

**Allowed in Educator Report:**
- Signal levels and maturity context
- Trend analysis and evidence
- Recommendations for intervention
- Comparison to maturity baselines (not to other students)
- Historical progression data

**Prohibited in Educator Report:**
- Student-identifiable data to unauthorized parties
- Raw evaluation scores as primary insight (correctness is context, not conclusion)
- Deficit framing ("Student is weak at..." → "Student developing skill in...")

---

### Output 3: Machine-Readable JSON

**Purpose:**  
Provide **structured data** for APIs, dashboards, analytics, and downstream systems.

**Characteristics:**
- **Standardized:** Consistent schema across all reports
- **Versioned:** Schema changes are explicit and backward-compatible
- **Complete:** Includes all relevant data layers
- **Filterable:** Allows consumers to extract what they need

**Example:**
```json
{
  "reportVersion": "1.0",
  "reportType": "progress_narrative",
  "userId": "U-1042",
  "generatedAt": "2026-01-26T14:32:00Z",
  "mode": "practice",
  "maturityBand": "developing",
  
  "thinkingProfile": {
    "signals": [
      {
        "name": "Structuring of Thought",
        "level": "high",
        "trend": "stable",
        "evidence": ["Clear decomposition", "Logical flow"],
        "maturityContext": {
          "interpretation": "above_typical",
          "note": "Consistently strong across 10/12 scenarios"
        }
      },
      {
        "name": "Clarification-Seeking Behavior",
        "level": "low",
        "trend": "stable",
        "evidence": ["Rarely asks questions despite ambiguity"],
        "maturityContext": {
          "interpretation": "below_typical",
          "note": "Flagged for remedial focus"
        }
      }
    ]
  },
  
  "scenarioProgression": {
    "totalAttempted": 12,
    "difficultyDistribution": {
      "novice": 2,
      "developing": 5,
      "competent": 5
    },
    "categoriesExplored": ["System Design", "Ethics", "Logical Reasoning"],
    "nextRecommendation": {
      "scenarioId": "SC-2010",
      "title": "Multi-Stakeholder Ethics",
      "difficulty": "advanced",
      "rationale": "Stretch challenge in weak domain (Ethics)"
    }
  },
  
  "responseEvaluation": {
    "skillScores": {
      "logic": 0.85,
      "communication": 0.70,
      "completeness": 0.60
    },
    "note": "Skill scores are low-weighted; thinking profile is primary indicator"
  },
  
  "suggestions": [
    "Assign scenarios emphasizing clarification-seeking (SC-1055, SC-2010)",
    "Continue advancing System Design difficulty",
    "Increase Ethics domain exposure"
  ]
}
```

**Schema Requirements:**
- Must be **versioned** (reportVersion field)
- Must include **timestamp** (generatedAt)
- Must include **user context** (mode, maturity, session type)
- Must separate **signals, evaluation, progression** into distinct objects
- Must include **evidence** for all signal assessments

---

## SECTION VI: MODE-AWARE REPORTING

From **Phase D: Guard Logic** (03-GUARD-LOGIC-CONSTITUTION.md), reporting must respect mode boundaries.

### Practice Mode

**Reporting Goal:**  
Encourage exploration, build confidence, guide growth.

**Tone:**  
Supportive, developmental, actionable.

**Allowed:**
- Narrative feedback with concrete suggestions
- Technique recommendations
- Growth area identification (positively framed)
- Hints for next scenarios

**Prohibited:**
- Grades or scores
- Comparisons to other users
- Negative framing ("You failed at...")

**Example Narrative:**
```
You're building strong structuring skills! Your reasoning is clear and organized.

Next challenge: Try stating your assumptions explicitly before diving into solutions. 
This helps you catch potential issues early.
```

---

### Learning Mode

**Reporting Goal:**  
Scaffold understanding, reinforce concepts, track concept mastery.

**Tone:**  
Educational, explanatory, concept-focused.

**Allowed:**
- Concept-based feedback ("You've mastered X, now let's explore Y")
- Technique demonstrations
- References to learning objectives
- Progress toward goals

**Prohibited:**
- Grading
- Time pressure indicators
- Competitive comparisons

**Example Narrative:**
```
You've demonstrated understanding of structured problem decomposition. 
This is a key skill for tackling complex scenarios.

Let's build on this by introducing scenarios that require you to handle 
ambiguity—where not all information is provided up front.
```

---

### Exam Mode

**Reporting Goal:**  
Measure skill objectively, provide factual summary.

**Tone:**  
Neutral, factual, minimal interpretation.

**Allowed:**
- Performance summary (structured, clear)
- Areas of strength and development (factual)
- Overall assessment (based on rubric, if applicable)

**Prohibited:**
- Hints or guidance for next attempt
- Technique recommendations (user is being measured, not taught)
- Encouragement or motivational language

**Example Narrative:**
```
Performance Summary:

You demonstrated strong logical structuring and problem decomposition. 
Your reasoning was clear and organized.

Areas for continued development include handling ambiguous information 
and identifying risks in complex scenarios.

Overall assessment: 8/10 scenarios completed successfully.
```

---

### Certification Mode

**Reporting Goal:**  
Validate skill against fixed standard, deliver pass/fail outcome.

**Tone:**  
Formal, criteria-based, definitive.

**Allowed:**
- Pass/fail status (based on rubric)
- Criteria met/not met (factual)
- Overall score (if applicable)
- Certification level achieved

**Prohibited:**
- Growth guidance (certification is validation, not learning)
- Hints or next steps
- Encouragement (outcome is what it is)

**Example Narrative:**
```
Certification Result: PASS

You have successfully demonstrated competence in structured reasoning 
and problem-solving under ambiguity.

Criteria Met:
  ✓ Logical structuring (8/10 scenarios)
  ✓ Assumption explicitness (7/10 scenarios)
  ✓ Risk identification (6/10 scenarios)

Overall Score: 21/30 (70% - passing threshold: 60%)

Certification Level: Competent Reasoning (Class 9-10 equivalent)
```

---

### Challenge Mode

**Reporting Goal:**  
Celebrate exceptional performance, identify areas for continued mastery.

**Tone:**  
Recognitive, aspirational, growth-oriented.

**Allowed:**
- Recognition of exceptional signals
- Stretch challenge recommendations
- Comparisons to advanced benchmarks (not other users)
- Encouragement to push limits

**Prohibited:**
- Grading (challenge is about growth, not measurement)
- Negative framing (challenges are opportunities, not failures)

**Example Narrative:**
```
Outstanding performance! You tackled an advanced scenario with confidence 
and systematic reasoning.

You're ready for expert-level challenges. Consider exploring scenarios 
that involve multi-stakeholder trade-offs and ethical complexity.
```

---

### Manual Mode

**Reporting Goal:**  
Support educator-driven instruction, provide requested insights.

**Tone:**  
Flexible, educator-controlled.

**Allowed:**
- Any information educator requests (within privacy boundaries)
- Custom report formats
- Raw data access (if authorized)

**Prohibited:**
- Exposing data beyond educator's authorization level

---

## SECTION VII: AGGREGATION LOGIC

The Progress Narrator follows a **multi-stage aggregation process**.

### Stage 1: Data Collection

**Gather all inputs:**
- Retrieve thinking profile from Thinking Profiler (Layer 4)
- Retrieve response evaluation from Validity Checker (Layer 3, if applicable)
- Retrieve scenario progression from Question Selector logs
- Retrieve user context (mode, maturity, session type)
- Retrieve historical trends from data store

**Output:**  
Raw dataset ready for aggregation.

---

### Stage 2: Signal Summarization

**Aggregate signals across scenarios:**
- Identify **consistent patterns** (signals that appear repeatedly)
- Detect **trends** (improving, stable, declining)
- Calculate **confidence levels** (how certain is each signal assessment?)
- Apply **maturity context** (from Phase G normalization)

**Example:**
```
Signal: Clarification-Seeking Behavior
  - Appeared in 10/12 scenarios
  - Level: Low (8 scenarios), Medium (2 scenarios)
  - Trend: Stable (no improvement over time)
  - Confidence: High (consistent evidence)
  - Maturity Context: Below typical for Developing band
```

**Output:**  
Signal summary with trends and context.

---

### Stage 3: Pattern Identification

**Identify cross-signal patterns:**
- **Strengths:** Signals consistently High with strong evidence
- **Growth Areas:** Signals consistently Low or declining
- **Emerging Skills:** Signals improving over time
- **Stable Behaviors:** Signals consistent and well-established

**Example Patterns:**
```
Strengths:
  - Structuring of Thought (High, stable, 10/12 scenarios)
  - Assumption Explicitness (High, improving, 9/12 scenarios)

Growth Areas:
  - Clarification-Seeking (Low, stable, needs targeted practice)
  - Risk Awareness (Medium, declining, monitor trend)

Emerging Skills:
  - Ambiguity Handling (Low → Medium, improvement detected)
```

**Output:**  
Interpreted patterns ready for narrative generation.

---

### Stage 4: Narrative Construction

**Generate audience-specific narrative:**
- **For Users:** Interpretive, encouraging, actionable
- **For Educators:** Diagnostic, detailed, with recommendations
- **For Systems:** Structured JSON with all data layers

**Narrative Construction Rules:**
- **Lead with strengths** (positive framing)
- **Frame growth areas as opportunities** (not deficits)
- **Provide concrete next steps** (actionable guidance)
- **Respect mode boundaries** (no hints in Exam, no grades in Practice)

**Output:**  
Final report in audience-appropriate format.

---

### Stage 5: Validation & Filtering

**Before output, validate:**
- Does report respect mode constraints?
- Are privacy boundaries enforced?
- Is maturity band hidden from user?
- Are raw scores appropriately contextualized (not primary focus)?
- Is language appropriate for audience (no technical jargon for users)?

**Output:**  
Validated report ready for delivery.

---

## SECTION VIII: SEPARATION OF CONCERNS

From **Phase A: System Constitution** (00-SYSTEM-CONSTITUTION.md):

**"Reporting logic must be independent of controllers."**

### What This Means

**Progress Narrator is a reusable service:**
- Does **not** know about HTTP requests, frontend UI, or API contracts
- Operates on **domain objects** (thinking profiles, evaluations, progression data)
- Outputs **domain reports** (narratives, JSON structures)

**Controllers/APIs handle:**
- Request validation
- Authentication/authorization
- Output formatting (HTML, PDF, JSON serialization)
- Delivery (email, dashboard, API response)

**Why This Matters:**
- Progress Narrator can be reused across multiple contexts (web, mobile, CLI, analytics)
- Reporting logic can be tested independently
- Changes to output format don't require changes to aggregation logic

---

## SECTION IX: IMMUTABILITY PRESERVATION

From **Phase F: Data Lifecycle** (05-DATA-LIFECYCLE-IMMUTABILITY.md):

**"Never alter historical submissions. Aggregate only for reporting, not for modifying raw records."**

### Immutability Rules for Reporting

**Rule 1: Reports Are Read-Only Views**

Reporting does **not** modify:
- Raw snapshots (Layer 1)
- Descriptive interpretations (Layer 2)
- Evaluative interpretations (Layer 3)
- Aggregated profiles (Layer 4)

Reports are **derived** from these layers, not stored back into them.

---

**Rule 2: Reports Are Versioned**

Each report includes:
- **reportVersion:** Schema version (e.g., "1.0")
- **generatedAt:** Timestamp of report generation
- **dataAsOf:** Timestamp of latest input data

**Why:**  
If user's profile changes (new scenarios attempted), re-generating the report produces a **new version**, not an update to the old one.

---

**Rule 3: Historical Reports Are Preserved**

If educator generates a report on 2026-01-15, that report remains **frozen** even if user completes more scenarios on 2026-01-20.

**Implementation:**
- Reports stored with unique IDs (reportId)
- Each report linked to specific data snapshots (via timestamps or version IDs)
- Re-generating a report creates a **new report**, not an overwrite

---

## SECTION X: GUARD LOGIC ENFORCEMENT

From **Phase D: Guard Logic** (03-GUARD-LOGIC-CONSTITUTION.md):

**"Prevent showing info not permitted by mode."**

### Reporting Guards

**Guard 1: Mode-Specific Content Filtering**

Before including any content in a report, check:
- Is this content allowed in current mode?
- Does user have permission to see this data?

**Example:**
```
IF mode == "exam":
  REMOVE hints, technique suggestions, encouragement
  KEEP performance summary, factual assessment

IF mode == "practice":
  REMOVE grades, scores, comparisons
  KEEP narrative feedback, growth suggestions
```

---

**Guard 2: Privacy Enforcement**

**Rule:**  
Never expose other users' data in reports.

**Prohibited:**
- Comparisons to other users ("You scored better than 75% of users")
- Class averages or percentiles
- Leaderboards or rankings

**Allowed:**
- Comparisons to maturity baselines (expected ranges for user's band)
- Self-comparisons over time ("Your clarification-seeking improved since last week")

---

**Guard 3: Maturity Band Concealment**

**Rule:**  
Maturity bands are **never** exposed to users.

**Prohibited in User-Facing Reports:**
- "You are a Developing user"
- "This is typical for your maturity level"
- Any mention of bands (Novice, Developing, Competent, Advanced, Expert)

**Allowed in Educator Reports:**
- "User is at Developing maturity"
- "Signal interpretation: Below typical for Developing band"

---

**Guard 4: Signal Level Abstraction**

**Rule:**  
Raw signal levels (Low/Medium/High) are **not** shown to users.

**Prohibited in User-Facing Reports:**
- "Your Clarification-Seeking is Low"
- "You scored Medium on Ambiguity Handling"

**Allowed in User-Facing Reports:**
- "You're building your comfort with ambiguous problems" (interpretive)
- "Consider asking more clarifying questions" (actionable, no label)

**Allowed in Educator Reports:**
- "Clarification-Seeking: Low (below typical for Developing)"

---

## SECTION XI: STUDENT-SPECIFIC SAFEGUARDS

From **Phase G: Maturity Baselines** (06-MATURITY-BASELINES-NORMALIZATION.md):

**"For school-aged users (Class 6-12), reporting has stricter safeguards."**

### Student Safeguard 1: No Negative Framing

**Prohibited:**
- "You struggle with ambiguity"
- "Your clarification-seeking is weak"
- "You failed to identify risks"

**Required:**
- "You're developing comfort with ambiguity"
- "Try asking clarifying questions to strengthen your approach"
- "Consider identifying potential risks before finalizing solutions"

---

### Student Safeguard 2: Encouragement Embedded

Every student report must include:
- Recognition of effort
- Acknowledgment of growth (even if small)
- Concrete next steps (not just deficits)

---

### Student Safeguard 3: No Comparisons (Ever)

**Prohibited:**
- Comparisons to peers
- Comparisons to class averages
- Comparisons to grade-level expectations

**Allowed:**
- Self-comparisons over time ("Your structuring improved since last week")

---

### Student Safeguard 4: Educator Reports Use Developmental Language

When generating reports for educators about students:

**Prohibited:**
- "Student is deficient in..."
- "Student failed to demonstrate..."

**Required:**
- "Student is developing skill in..."
- "Student shows emerging capability in..."

---

## SECTION XII: FAILURE MODES PREVENTED

| Risk | Prevention Status |
|------|-------------------|
| **Data dumping (overwhelming users)** | ✅ Prevented: Reports are interpretive narratives, not raw data |
| **Mode leakage (hints in Exam)** | ✅ Prevented: Mode-aware content filtering |
| **Privacy violations (showing others' data)** | ✅ Prevented: Privacy guards enforce user isolation |
| **Maturity exposure (showing bands to users)** | ✅ Prevented: Band concealment guard |
| **Negative labeling (deficit framing)** | ✅ Prevented: Positive framing enforced, especially for students |
| **Historical data modification** | ✅ Prevented: Reports are read-only derived views |
| **Score-centric reporting** | ✅ Prevented: Thinking profile emphasized, scores contextualized |

---

## SECTION XIII: CONSTITUTIONAL ALIGNMENT

### Alignment with Phase A: System Constitution

**From 00-SYSTEM-CONSTITUTION.md:**
- "No labels" → Reports use interpretive language, not labels
- "Growth mindset" → Reports frame growth areas positively
- "Hidden profiling" → Maturity bands and raw signals concealed from users

---

### Alignment with Phase D: Guard Logic

**From 03-GUARD-LOGIC-CONSTITUTION.md:**
- "Mode shapes behavior" → Reporting adapts to mode boundaries
- "Pre-AI enforcement" → Content filtered before report generation

---

### Alignment with Phase E: Cognitive Signals

**From 04-COGNITIVE-SIGNAL-FRAMEWORK.md:**
- "Signals are descriptive, not evaluative" → Reports interpret, not judge
- "Low is not bad" → Reports contextualize signal levels with maturity

---

### Alignment with Phase F: Data Lifecycle

**From 05-DATA-LIFECYCLE-IMMUTABILITY.md:**
- "Immutability sacred" → Reports are read-only, never modify source data
- "Versioning required" → Reports are versioned and timestamped

---

### Alignment with Phase G: Maturity Baselines

**From 06-MATURITY-BASELINES-NORMALIZATION.md:**
- "Maturity is context" → Reports include maturity-normalized interpretations
- "Never expose bands to users" → Guards enforce concealment

---

### Alignment with Phase H: Adaptive Scenario Selection

**From 07-ADAPTIVE-SCENARIO-SELECTION.md:**
- "Selection rationale feeds reporting" → Progression data included in reports
- "Recommendations are actionable" → Reports suggest next scenarios

---

## SECTION XIV: IMPLEMENTATION CONSTRAINTS

These constraints guide implementation without specifying technology.

### Constraint 1: Report Templates Must Be Externalized

**Rule:**  
Narrative templates and language must not be hardcoded.

**Why:**  
Language may need tuning based on user feedback or cultural context.

**Requirement:**
- Templates stored in configuration (YAML, JSON, database)
- Templates support variable substitution (e.g., `{{signal}}`, `{{trend}}`)
- Template changes versioned

---

### Constraint 2: Reports Must Be Cacheable

**Rule:**  
If input data hasn't changed, report generation should be fast (cached).

**Why:**  
Educators may request same report multiple times; no need to recompute.

**Implementation:**
- Cache reports with TTL (time-to-live)
- Invalidate cache when new data arrives (new scenario completed)

---

### Constraint 3: Reports Must Be Filterable

**Rule:**  
Consumers must be able to request **partial reports** (e.g., "only thinking profile, skip evaluation").

**Why:**  
Not all consumers need all data; filtering reduces payload size.

**Implementation:**
- JSON API supports query parameters (e.g., `?include=thinkingProfile,progression`)
- Service layer supports selective aggregation

---

## SECTION XV: TESTING & VALIDATION

### Test Scenario 1: Mode-Specific Content Filtering

**Test:**  
Generate report for user in Practice Mode.

**Expected:**
- Report includes narrative feedback, suggestions, encouragement
- Report does not include grades, scores, or comparisons
- Hints and technique recommendations are present

---

**Test:**  
Generate report for same user in Exam Mode.

**Expected:**
- Report includes performance summary, factual assessment
- Report does not include hints, encouragement, or suggestions
- Tone is neutral and factual

---

### Test Scenario 2: Maturity Band Concealment

**Test:**  
Generate user-facing report for Developing user.

**Expected:**
- Report does not mention "Developing" band
- Report does not mention any maturity labels
- Interpretations are framed without referencing bands

---

### Test Scenario 3: Privacy Enforcement

**Test:**  
Generate report for User A.

**Expected:**
- Report includes only User A's data
- No comparisons to other users
- No class averages or percentiles

---

### Test Scenario 4: Immutability Preservation

**Test:**  
Generate report, then user completes new scenario.

**Expected:**
- Original report remains unchanged
- Re-generating report creates **new version** with updated data
- Both reports are preserved with distinct timestamps

---

### Test Scenario 5: Student Safeguards

**Test:**  
Generate student report with Low signal in Clarification-Seeking.

**Expected:**
- Report uses developmental language ("building skill in...")
- Report does not use deficit language ("weak," "struggling")
- Report includes encouragement and concrete next steps

---

## SECTION XVI: EDGE CASES

### Edge Case 1: Insufficient Data

**Scenario:**  
User has completed only 1 scenario; insufficient data for trend analysis.

**Response:**
- Report notes "Early stage; more data needed for comprehensive profile"
- Focus on observed behaviors in single scenario
- Avoid making strong claims about trends
- Encourage continued engagement

---

### Edge Case 2: Conflicting Signals

**Scenario:**  
User shows High Confidence but Low Risk Awareness (potential overconfidence).

**Response:**
- Report notes pattern explicitly
- Interpret as "User shows confidence but may benefit from considering risks"
- Recommend scenarios that emphasize risk identification
- Avoid labeling as "overconfident" (negative framing)

---

### Edge Case 3: Declining Trend

**Scenario:**  
User's signals were High, now declining to Medium or Low.

**Response:**
- Report notes trend objectively
- Investigate context (increased scenario difficulty? External factors?)
- Avoid alarming language ("Your skills are deteriorating")
- Frame as "Recent scenarios have been more challenging; let's consolidate"

---

### Edge Case 4: Exceptional Performance

**Scenario:**  
User consistently shows High signals across all dimensions.

**Response:**
- Report recognizes exceptional performance
- Suggest stretch challenges or advanced scenarios
- Avoid creating complacency ("You've mastered everything")
- Encourage continued growth ("Ready for expert-level complexity")

---

### Edge Case 5: Remedial Flag Active

**Scenario:**  
User has Low Clarification-Seeking flagged for remedial focus.

**Response:**
- Report highlights this as **growth opportunity** (not failure)
- Recommend targeted scenarios
- Track progress in subsequent reports
- Celebrate when flag is cleared

---

## SECTION XVII: RELATIONSHIP TO OTHER PHASES

### Upstream Dependencies

**Phase A-H: All Prior Phases**  
- Phase E (Cognitive Signals) defines what to report
- Phase F (Data Lifecycle) defines where data comes from
- Phase G (Maturity Baselines) provides normalization context
- Phase H (Scenario Selection) provides progression data

---

### Downstream Consumers

**Frontend Components:**
- Student dashboard (user-facing narrative)
- Educator dashboard (comprehensive reports)
- Analytics dashboards (machine-readable JSON)

**APIs:**
- REST/GraphQL endpoints serve JSON reports
- Webhooks notify external systems of report generation

**Learning Path Orchestration:**
- Progression data feeds back into Question Selector
- Recommendations inform next scenario selection

---

## SECTION XVIII: NON-GOALS OF THIS PHASE

Phase I explicitly does **not**:

### Non-Goal 1: Generate Profiles

**Why:**  
Thinking Profiler generates profiles; Progress Narrator aggregates and narrates them.

### Non-Goal 2: Evaluate Responses

**Why:**  
Validity Checker evaluates responses; Progress Narrator reports evaluation results.

### Non-Goal 3: Select Next Scenarios

**Why:**  
Question Selector handles selection; Progress Narrator reports selection rationale.

### Non-Goal 4: Modify Historical Data

**Why:**  
Phase F immutability preserved; reporting is read-only.

### Non-Goal 5: Enforce User Actions

**Why:**  
Reports inform, not enforce. Users (or educators) decide next steps.

---

## SECTION XIX: FINAL LOCK DECLARATION

```json
{
  "phase": "I",
  "name": "Aggregation & Reporting",
  "status": "frozen_for_mvp",
  "core_principle": "The same data tells different stories to different audiences.",
  "version": "1.0",
  "last_updated": "2026-01-26"
}
```

**From this point forward:**

- Reporting is **audience-aware** (users, educators, systems get appropriate views)
- Reporting is **mode-aware** (adapts to practice, exam, certification contexts)
- Reporting is **interpretive** (narratives, not data dumps)
- Reporting is **read-only** (never modifies historical data)
- Reporting is **privacy-respecting** (no cross-user comparisons, maturity concealed)
- Reporting is **positively framed** (especially for students)

**Any violation of these principles is a constitutional breach.**

---

**End of Aggregation & Reporting Framework**

---

## APPENDIX A: SAMPLE USER-FACING REPORTS

### Sample 1: Practice Mode (Novice User)

```
Your Thinking Journey

Great work on your recent scenarios! Here's what we noticed:

Strengths:
  You're learning to break problems into smaller pieces. This helps you 
  tackle complex challenges step-by-step.

Growing Skills:
  When problems are unclear or missing information, try pausing to ask 
  clarifying questions. This helps you avoid making assumptions that 
  might not be true.

What to Try Next:
  - Before jumping to a solution, ask yourself: "What information is missing?"
  - Write down your assumptions so you can test them later
  - Practice with scenarios that have ambiguous or incomplete details

Keep exploring—you're building real problem-solving skills!
```

---

### Sample 2: Exam Mode (Competent User)

```
Performance Summary

You demonstrated strong structured reasoning across 8/10 scenarios. 
Your problem decomposition was clear and logical.

Areas of Strength:
  - Structuring of Thought
  - Assumption Explicitness
  - Risk Awareness

Areas for Continued Development:
  - Handling ambiguous information
  - Clarification-seeking behavior

Overall Assessment: 8/10 scenarios completed successfully.
```

---

### Sample 3: Certification Mode (Advanced User)

```
Certification Result: PASS

You have successfully demonstrated advanced competence in structured 
reasoning and problem-solving under uncertainty.

Criteria Met:
  ✓ Logical Structuring (9/10 scenarios)
  ✓ Assumption Explicitness (8/10 scenarios)
  ✓ Risk Identification (7/10 scenarios)
  ✓ Ambiguity Handling (8/10 scenarios)

Overall Score: 32/40 (80% - passing threshold: 70%)

Certification Level: Advanced Reasoning (Class 11-12 equivalent)

Certificate ID: CERT-2026-ADV-U1042
Issued: January 26, 2026
Valid Until: January 26, 2028
```

---

## APPENDIX B: SAMPLE EDUCATOR REPORT

```
Student Thinking Profile Report
Generated: January 26, 2026, 2:45 PM
Student ID: U-1042 (anonymized as "Student A" in shared reports)
Maturity Band: Developing
Session Count: 15 (Practice Mode)
Time Period: January 1-26, 2026

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

THINKING SIGNALS SUMMARY

✓ Structuring of Thought: HIGH
  - Level: High (consistent across 13/15 scenarios)
  - Trend: Stable
  - Evidence: Clear problem decomposition, logical flow, organized reasoning
  - Maturity Context: Above typical for Developing band
  - Interpretation: Strong foundation for advanced reasoning

⚠ Clarification-Seeking Behavior: LOW
  - Level: Low (stable over 12/15 scenarios)
  - Trend: No improvement
  - Evidence: User rarely asks questions despite ambiguity; proceeds with implicit assumptions
  - Maturity Context: Below typical for Developing band
  - Flag: Remedial focus recommended
  - Suggested Intervention: Assign scenarios with explicit ambiguity that reward question-asking (SC-1055, SC-2010, SC-3005)

• Ambiguity Handling: MEDIUM
  - Level: Medium (improving trend: Low → Medium over 10 scenarios)
  - Trend: Improving
  - Evidence: User notes missing information, proceeds with caveats
  - Maturity Context: Typical for Developing band
  - Interpretation: Positive growth trajectory

• Assumption Explicitness: MEDIUM → HIGH
  - Level: Improving (Medium in scenarios 1-8, High in scenarios 9-15)
  - Trend: Improving
  - Evidence: User increasingly states assumptions before reasoning
  - Maturity Context: Approaching above-typical for Developing band
  - Interpretation: Emerging strength

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SCENARIO PROGRESSION

Total Scenarios Attempted: 15
Difficulty Distribution:
  - Novice: 3 scenarios
  - Developing: 8 scenarios
  - Competent: 4 scenarios

Categories Explored:
  - System Design: 7 scenarios (strong performance)
  - Logical Reasoning: 5 scenarios (strong performance)
  - Ethics: 3 scenarios (moderate performance)

Success Patterns:
  ✓ Excels at structured logic problems
  ✓ Strong in scenarios with clear requirements
  ⚠ Struggles with ambiguous ethics scenarios

Next Recommendation:
  SC-2010: "Multi-Stakeholder Ethics" (Advanced, Ethics)
  Rationale: Stretch challenge in weaker domain; emphasizes clarification-seeking

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SUGGESTED INTERVENTIONS

1. Targeted Clarification-Seeking Practice (Priority: High)
   - Assign scenarios: SC-1055, SC-2010, SC-3005
   - These scenarios reward explicit question-asking
   - Monitor for improvement over next 5 scenarios

2. Continue Advancing System Design (Priority: Medium)
   - Student shows strength here; ready for Competent-level scenarios
   - Maintain challenge without overwhelming

3. Increase Ethics Domain Exposure (Priority: Medium)
   - Student has limited exposure to ethics scenarios
   - Balance domain diversity to build transferable skills

4. Celebrate Growth in Assumption Explicitness (Priority: Low)
   - Positive trend detected; reinforce with recognition
   - Encourage student to maintain this habit

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MATURITY PROGRESSION

Current Band: Developing
Progression History:
  - January 1, 2026: Novice
  - January 15, 2026: Re-baselined to Developing (sustained improvement in structuring and assumption explicitness)

Next Re-baselining Criteria:
  - Improve Clarification-Seeking to Medium (currently Low)
  - Maintain High Structuring across 10+ scenarios
  - Complete 20+ total scenarios

Estimated Timeline to Next Band (Competent): 4-6 weeks (assuming consistent engagement)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ENGAGEMENT METRICS

Session Frequency: 3-4 sessions per week (consistent)
Average Time per Scenario: 15-20 minutes
Completion Rate: 100% (no abandoned scenarios)
Hint Usage: Moderate (2-3 hints per scenario, applied effectively)

Interpretation: Student is highly engaged and motivated. Consistent completion rate indicates appropriate challenge level.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NOTES FOR EDUCATORS

This student shows strong foundational reasoning skills and is progressing well. The primary growth area is clarification-seeking behavior—encouraging the student to pause and ask questions when information is ambiguous or incomplete.

Consider framing this as: "Before diving into a solution, take a moment to identify what you know and what you don't know. What questions would help you clarify the problem?"

Avoid framing as deficit ("You're not asking enough questions"). Instead, position as skill-building opportunity.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

End of Report
```

---

## APPENDIX C: MACHINE-READABLE JSON SCHEMA

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Progress Narrative Report",
  "type": "object",
  "required": ["reportVersion", "reportType", "userId", "generatedAt", "mode"],
  "properties": {
    "reportVersion": {
      "type": "string",
      "description": "Schema version (e.g., '1.0')"
    },
    "reportType": {
      "type": "string",
      "enum": ["progress_narrative", "educator_report", "certification_result"],
      "description": "Type of report"
    },
    "userId": {
      "type": "string",
      "description": "User identifier"
    },
    "generatedAt": {
      "type": "string",
      "format": "date-time",
      "description": "Report generation timestamp (ISO 8601)"
    },
    "dataAsOf": {
      "type": "string",
      "format": "date-time",
      "description": "Timestamp of latest input data"
    },
    "mode": {
      "type": "string",
      "enum": ["practice", "learning", "exam", "certification", "challenge", "manual"],
      "description": "Mode in which report was generated"
    },
    "maturityBand": {
      "type": "string",
      "enum": ["novice", "developing", "competent", "advanced", "expert"],
      "description": "User's current maturity band (included only in educator/admin reports)"
    },
    "thinkingProfile": {
      "type": "object",
      "properties": {
        "signals": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["name", "level", "trend", "evidence"],
            "properties": {
              "name": {"type": "string"},
              "level": {"type": "string", "enum": ["low", "medium", "high"]},
              "trend": {"type": "string", "enum": ["improving", "stable", "declining"]},
              "evidence": {"type": "array", "items": {"type": "string"}},
              "maturityContext": {
                "type": "object",
                "properties": {
                  "interpretation": {"type": "string", "enum": ["below_typical", "typical", "above_typical"]},
                  "note": {"type": "string"}
                }
              }
            }
          }
        }
      }
    },
    "scenarioProgression": {
      "type": "object",
      "properties": {
        "totalAttempted": {"type": "integer"},
        "difficultyDistribution": {
          "type": "object",
          "properties": {
            "novice": {"type": "integer"},
            "developing": {"type": "integer"},
            "competent": {"type": "integer"},
            "advanced": {"type": "integer"},
            "expert": {"type": "integer"}
          }
        },
        "categoriesExplored": {"type": "array", "items": {"type": "string"}},
        "nextRecommendation": {
          "type": "object",
          "properties": {
            "scenarioId": {"type": "string"},
            "title": {"type": "string"},
            "difficulty": {"type": "string"},
            "rationale": {"type": "string"}
          }
        }
      }
    },
    "responseEvaluation": {
      "type": "object",
      "properties": {
        "skillScores": {
          "type": "object",
          "additionalProperties": {"type": "number", "minimum": 0, "maximum": 1}
        },
        "note": {"type": "string"}
      }
    },
    "suggestions": {
      "type": "array",
      "items": {"type": "string"},
      "description": "Actionable recommendations"
    },
    "userNarrative": {
      "type": "string",
      "description": "User-facing interpretive narrative (if applicable)"
    },
    "educatorNarrative": {
      "type": "string",
      "description": "Educator-facing detailed report (if applicable)"
    }
  }
}
```

---

## APPENDIX D: REPORTING ANTI-PATTERNS

### Anti-Pattern 1: Data Dumping

**Problem:**  
Showing users raw JSON or all signal levels without interpretation.

**Why It Fails:**  
Users don't understand technical details; overwhelming data reduces engagement.

**Solution:**  
Generate interpretive narratives that explain what signals mean in plain language.

---

### Anti-Pattern 2: Score-Centric Reporting

**Problem:**  
Leading with correctness scores or grades as primary message.

**Why It Fails:**  
Violates constitution ("evaluation is step-aware, not outcome-aware"); misses thinking profile insights.

**Solution:**  
Lead with thinking profile interpretation; contextualize correctness as secondary.

---

### Anti-Pattern 3: Deficit Framing

**Problem:**  
"You're weak at X," "You failed to demonstrate Y," "You struggle with Z."

**Why It Fails:**  
Demotivating; violates growth mindset principles; especially harmful for students.

**Solution:**  
Use developmental framing: "You're building skill in X," "Let's strengthen Y," "Opportunity to explore Z."

---

### Anti-Pattern 4: One-Size-Fits-All Reports

**Problem:**  
Same report format for Practice, Exam, Certification modes.

**Why It Fails:**  
Violates mode boundaries; users expect different information in different contexts.

**Solution:**  
Generate mode-aware reports with appropriate tone and content.

---

### Anti-Pattern 5: Ignoring Mode Constraints

**Problem:**  
Including hints in Exam reports, or grades in Practice reports.

**Why It Fails:**  
Violates guard logic; undermines mode integrity.

**Solution:**  
Apply mode-specific content filtering before report generation.

---

**Document Control:**  
This document is frozen for MVP and may only be amended through explicit versioning and constitutional review.

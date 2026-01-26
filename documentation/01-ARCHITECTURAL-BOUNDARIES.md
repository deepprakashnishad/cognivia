# ARCHITECTURAL BOUNDARIES & FLOW DISCIPLINE

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** Non-Executable Architectural Definition  
**Parent Document:** 00-SYSTEM-CONSTITUTION.md

---

## PREAMBLE

This document defines the **logical boundaries**, **flow discipline**, and **communication prohibitions** that prevent architectural violations of the system's constitutional intent.

**Enforcement Goal:**  
Make it structurally difficult to violate student safety, learning integrity, and cognitive growth principles.

---

## SECTION I: SERVICES & RESPONSIBILITIES

These are the logical components of the system. Each has a single, clear responsibility.

---

### Service 1: **Interaction Capture**

**Primary Responsibility:**  
Record raw student input exactly as provided, without interpretation or judgment.

**What It Produces:**
- Immutable raw input records (text, selections, timestamps, question context)
- Metadata (device type, input method, interaction duration)

**What It May Consume:**
- User interface events
- Session identifiers
- Question identifiers

**What It Must NEVER Do:**
- Interpret meaning
- Evaluate correctness
- Modify or normalize input
- Apply any transformation logic
- Store anything beyond the raw interaction

**Rationale:**  
Truth preservation. The student's actual response must be preserved exactly, or all downstream reasoning becomes suspect.

---

### Service 2: **Intent Interpreter**

**Primary Responsibility:**  
Understand what the student is attempting to communicate, without judging if it is correct.

**What It Produces:**
- Parsed intent structures (what the student meant to say)
- Ambiguity flags (where input is unclear)
- Clarification prompts (if input is incomprehensible)

**What It May Consume:**
- Raw input from Interaction Capture
- Question context (what was asked)
- Language and domain models (for parsing)

**What It Must NEVER Do:**
- Evaluate correctness or validity
- Compare to expected answers
- Build reasoning graphs
- Update any profile or signal
- Store anything about the student's ability

**Rationale:**  
Interpretation is descriptive, not diagnostic. Mixing understanding with evaluation creates bias.

---

### Service 3: **Reasoning Mapper**

**Primary Responsibility:**  
Decompose the student's interpreted response into discrete logical steps, assumptions, and transitions.

**What It Produces:**
- Reasoning graphs (step-by-step breakdown of logic flow)
- Assumption lists (what the student took for granted)
- Transition markers (how the student moved from one step to the next)

**What It May Consume:**
- Interpreted intent from Intent Interpreter
- Domain knowledge models (what constitutes a logical step in this domain)
- Question structure (what reasoning was expected)

**What It Must NEVER Do:**
- Mark steps as correct or incorrect
- Localize errors
- Generate guidance
- Update profiles
- Compare reasoning to other students

**Rationale:**  
Structure analysis must be pure description. Error detection happens elsewhere.

---

### Service 4: **Validity Checker**

**Primary Responsibility:**  
Identify the **first** point where reasoning becomes invalid, without explaining why or how to fix it.

**What It Produces:**
- Error location markers (step index where reasoning breaks)
- Validity boundaries (up to which step reasoning was sound)
- Error type tags (internal use only: logical fallacy, false assumption, arithmetic error, etc.)

**What It May Consume:**
- Reasoning graphs from Reasoning Mapper
- Domain correctness rules
- Expected reasoning paths (not "right answers," but valid reasoning patterns)

**What It Must NEVER Do:**
- Generate hints or guidance
- Explain why something is wrong
- Update student profiles
- Produce student-facing messages
- Suggest corrections

**Rationale:**  
Diagnosis and treatment are separate. This service finds the problem; others solve it.

---

### Service 5: **Guidance Composer**

**Primary Responsibility:**  
Produce hints that lead the student toward self-correction without revealing answers.

**What It Produces:**
- Graduated hints (increasing specificity across multiple attempts)
- Reflection prompts (questions that trigger self-examination)
- Clarification requests (if the error is rooted in misunderstanding)

**What It May Consume:**
- Error locations from Validity Checker
- Reasoning graphs from Reasoning Mapper
- Question context
- Hint history (what hints were already given in this session)
- Hint effectiveness patterns (what types of hints work, from past aggregated data)

**What It Must NEVER Do:**
- Access individual student profiles
- Reveal answers directly
- Judge the student's ability
- Compare student performance to others
- Update any persistent data

**Rationale:**  
Guidance must be fair and context-specific. Personalization happens elsewhere, on a different timescale.

---

### Service 6: **Thinking Profiler**

**Primary Responsibility:**  
Extract behavioral patterns from reasoning graphs over time, without labeling or categorizing the student.

**What It Produces:**
- Behavioral signals (non-categorical patterns like "often skips assumption validation")
- Pattern confidence scores (internal only, based on frequency and recency)
- Signal decay schedules (older patterns fade to allow for growth)

**What It May Consume:**
- Reasoning graphs from Reasoning Mapper (historical, not real-time)
- Error locations from Validity Checker (historical trends)
- Temporal context (how long since last interaction)

**What It Must NEVER Do:**
- Generate labels or categories ("weak at algebra")
- Produce student-facing messages
- Influence real-time guidance
- Store anything that resembles a score, grade, or rank
- Predict future performance or intelligence
- Be exposed to students in any form

**Rationale:**  
Profiling must be invisible, reversible, and non-judgmental. It exists only to improve future question selection.

---

### Service 7: **Progress Narrator**

**Primary Responsibility:**  
Translate system observations into student-facing growth narratives that are encouraging and non-comparative.

**What It Produces:**
- Progress statements ("You've explored 5 reasoning strategies this week")
- Reflection summaries ("You noticed your own assumption today—that's growth")
- Exploration breadth indicators ("You've worked with 3 different problem types")

**What It May Consume:**
- Interaction counts (number of questions attempted)
- Topic diversity metrics (range of concepts engaged)
- Self-correction events (when student fixed their own reasoning)

**What It Must NEVER Do:**
- Use numbers as performance metrics (no percentages, scores, ranks)
- Compare students to each other
- Expose internal signals from Thinking Profiler
- Use judgmental language ("good," "bad," "weak," "strong")
- Create competitive pressure

**Rationale:**  
Narrative must motivate without quantifying. Growth is experiential, not numeric.

---

### Service 8: **Question Selector**

**Primary Responsibility:**  
Choose the next question based on exploration goals and behavioral signals, without creating predictable patterns.

**What It Produces:**
- Next question recommendation
- Question weighting adjustments (which topics to emphasize)

**What It May Consume:**
- Behavioral signals from Thinking Profiler (aged, not real-time)
- Topic interaction history (which domains explored recently)
- Exploration diversity targets (prevent repetition)

**What It Must NEVER Do:**
- Select questions to "trap" or "test" students
- Create difficulty ladders based on perceived ability
- Expose why a question was chosen
- Use signals to pigeonhole students into narrow paths
- Optimize for correctness rates

**Rationale:**  
Question selection must serve exploration, not sorting. Students must encounter challenge without feeling targeted.

---

### Service 9: **Session Guardian**

**Primary Responsibility:**  
Enforce data lifecycle rules and prevent cross-contamination between visibility layers.

**What It Produces:**
- Data deletion confirmations (ephemeral data purged)
- Access control enforcement (who can see what)
- Anonymization transformations (for aggregated insights)

**What It May Consume:**
- Lifecycle policy definitions
- Session state markers (active, ended, archived)
- Data classification tags (ephemeral, session-persistent, cross-session)

**What It Must NEVER Do:**
- Allow student-visible data to contain internal signals
- Permit direct access to profiles by student-facing components
- Store ephemeral data beyond session boundaries
- Leak internal reasoning into logs or error messages

**Rationale:**  
Trust requires strict boundaries. This service is the enforcement mechanism.

---

## SECTION II: DATA FLOW STAGES

This section defines the **one-way lifecycle** of data from capture to feedback.

**Critical Rule:**  
Data flows forward only. Once transformed, the original form must remain immutable.

---

### Stage 1: **Raw Capture**

**What Enters:**
- Student input (keystrokes, selections, drawings, voice)
- Interaction metadata (timestamps, device context)

**What Leaves:**
- Immutable raw input record

**Allowed Transformations:**
- None. This is write-once, read-many.

**Immutability Requirement:**
- Raw input must NEVER be modified, even to "fix" typos or normalize formatting.

**Rationale:**  
If we change what the student said, we're no longer evaluating the student—we're evaluating our interpretation.

---

### Stage 2: **Intent Extraction**

**What Enters:**
- Raw input record
- Question context

**What Leaves:**
- Parsed intent structure
- Ambiguity markers

**Allowed Transformations:**
- Natural language parsing
- Mathematical notation interpretation
- Diagram-to-logic conversion

**Immutability Requirement:**
- Once intent is extracted, it becomes read-only for downstream stages.
- If re-interpretation is needed, start from raw input again (fork, don't mutate).

**Rationale:**  
Intent interpretation is hypothesis generation. The hypothesis must be stable or downstream analysis becomes incoherent.

---

### Stage 3: **Reasoning Decomposition**

**What Enters:**
- Interpreted intent
- Domain reasoning models

**What Leaves:**
- Reasoning graph (steps, assumptions, transitions)

**Allowed Transformations:**
- Logical step extraction
- Assumption surfacing
- Dependency mapping

**Immutability Requirement:**
- Reasoning graphs are snapshots, not living documents.
- If reasoning changes (student revises answer), create a new graph with version linkage.

**Rationale:**  
Reasoning analysis must be traceable. Overwriting graphs destroys the audit trail.

---

### Stage 4: **Validity Assessment**

**What Enters:**
- Reasoning graph
- Domain correctness rules

**What Leaves:**
- Error location markers
- Validity boundaries

**Allowed Transformations:**
- Logical consistency checking
- Domain rule application
- First-error localization

**Immutability Requirement:**
- Validity assessments are judgments frozen in time.
- If rules change, reassess with versioned rule sets—don't overwrite old assessments.

**Rationale:**  
Students may revisit old questions. They must see consistent evaluation, or trust erodes.

---

### Stage 5: **Guidance Formation**

**What Enters:**
- Error locations
- Reasoning graphs
- Hint history (session-only)

**What Leaves:**
- Student-facing hints
- Reflection prompts

**Allowed Transformations:**
- Hint template selection
- Specificity graduation
- Phrasing adaptation

**Immutability Requirement:**
- Once a hint is delivered, it is logged as immutable history.
- Never revise or delete delivered hints.

**Rationale:**  
Students may refer back to hints. Changing them retroactively creates confusion.

---

### Stage 6: **Behavioral Extraction (Delayed)**

**What Enters:**
- Historical reasoning graphs (not real-time)
- Historical error patterns (not current session)

**What Leaves:**
- Behavioral signals (patterns, not judgments)
- Pattern confidence scores

**Allowed Transformations:**
- Frequency analysis
- Recency weighting
- Signal decay application

**Immutability Requirement:**
- Signals are temporal—they decay over time but are never deleted.
- If a pattern disappears, the signal fades to zero, but the history remains.

**Rationale:**  
Growth must overwrite old patterns, but we must remember that patterns existed (for system learning, not student judgment).

---

### Stage 7: **Narrative Construction**

**What Enters:**
- Interaction statistics (counts, not judgments)
- Topic diversity metrics
- Self-correction events

**What Leaves:**
- Progress statements (student-facing)
- Reflection prompts

**Allowed Transformations:**
- Metric-to-language conversion (avoiding numeric framing)
- Encouragement tone injection
- Temporal contextualization ("this week," "recently")

**Immutability Requirement:**
- Delivered narratives are preserved as history.
- Students must be able to look back and see growth over time.

**Rationale:**  
Narrative consistency builds trust. Rewriting history destroys it.

---

### Stage 8: **Aggregation (Anonymous)**

**What Enters:**
- Fully anonymized reasoning patterns (no student identifiers)
- System effectiveness metrics (which hints worked)

**What Leaves:**
- Trend reports (for system improvement)
- Hint library updates

**Allowed Transformations:**
- Cross-student aggregation
- Statistical summarization
- Pattern clustering

**Immutability Requirement:**
- Individual student data must be stripped of identifiers **before** entering this stage.
- Once anonymized, re-identification is forbidden.

**Rationale:**  
System improvement is ethical only when students cannot be identified.

---

## SECTION III: ONE-WAY DEPENDENCIES

This section defines **who may call whom** and **who must never call back**.

**Arrow Notation:**
- `A → B` means "A may invoke B"
- `A ⇏ B` means "A is forbidden from invoking B"
- `A ⇢ B` means "A may read from B, but not invoke"

---

### Dependency Rule 1: **Capture is Terminal**

**Rule:**
```
Interaction Capture ⇏ All Other Services
```

**Explanation:**  
Capture writes once and never calls anything. All other services pull from it.

**Enforcement:**  
Interaction Capture has no outbound interfaces. It is write-only.

---

### Dependency Rule 2: **Interpretation Flows Forward Only**

**Rule:**
```
Intent Interpreter → Reasoning Mapper (allowed)
Intent Interpreter ⇏ Validity Checker (forbidden)
Intent Interpreter ⇏ Guidance Composer (forbidden)
Intent Interpreter ⇏ Thinking Profiler (forbidden)
```

**Explanation:**  
Intent Interpreter produces parsed meaning. Only Reasoning Mapper consumes it.

**Enforcement:**  
Intent Interpreter cannot access downstream services. It doesn't know they exist.

---

### Dependency Rule 3: **Reasoning Mapping is Read-Only Downstream**

**Rule:**
```
Reasoning Mapper → Validity Checker (produces for)
Reasoning Mapper → Thinking Profiler (produces for, delayed)
Reasoning Mapper ⇏ Guidance Composer (forbidden direct invocation)
Validity Checker ⇏ Reasoning Mapper (forbidden callback)
```

**Explanation:**  
Reasoning Mapper creates structure. Others read that structure. No callbacks allowed.

**Enforcement:**  
Reasoning Mapper has no inbound write interfaces. It is read-only after creation.

---

### Dependency Rule 4: **Validity Checking is Isolated**

**Rule:**
```
Validity Checker → Guidance Composer (produces for)
Validity Checker ⇏ Thinking Profiler (forbidden direct communication)
Validity Checker ⇏ Progress Narrator (forbidden)
```

**Explanation:**  
Validity Checker finds errors. Only Guidance Composer uses that information in real-time.

**Enforcement:**  
Validity Checker has one outbound channel: to Guidance Composer. Nothing else.

---

### Dependency Rule 5: **Guidance is Student-Facing Only**

**Rule:**
```
Guidance Composer → Student Interface (allowed)
Guidance Composer ⇏ Thinking Profiler (forbidden)
Guidance Composer ⇏ Question Selector (forbidden)
Thinking Profiler ⇏ Guidance Composer (forbidden real-time influence)
```

**Explanation:**  
Guidance Composer produces hints for students. It does not update profiles or select questions.

**Enforcement:**  
Guidance Composer has no write access to persistent storage beyond hint logs.

---

### Dependency Rule 6: **Profiling is Asynchronous and Invisible**

**Rule:**
```
Thinking Profiler ⇢ Reasoning Mapper (reads historical data only)
Thinking Profiler ⇢ Validity Checker (reads historical data only)
Thinking Profiler → Question Selector (produces signals for, delayed)
Thinking Profiler ⇏ Guidance Composer (forbidden)
Thinking Profiler ⇏ Progress Narrator (forbidden)
Thinking Profiler ⇏ Student Interface (forbidden)
```

**Explanation:**  
Thinking Profiler operates on historical data only. It influences future question selection, not current guidance.

**Enforcement:**  
Thinking Profiler runs on a separate timescale. It has no real-time interfaces.

---

### Dependency Rule 7: **Narration is Output-Only**

**Rule:**
```
Progress Narrator ⇢ Interaction Capture (reads counts)
Progress Narrator ⇢ Session Guardian (reads allowed metrics)
Progress Narrator ⇏ Thinking Profiler (forbidden access to signals)
Progress Narrator → Student Interface (allowed)
```

**Explanation:**  
Progress Narrator translates activity into encouragement. It never accesses internal signals.

**Enforcement:**  
Progress Narrator sees only what Session Guardian explicitly exposes (counts, diversity, self-corrections).

---

### Dependency Rule 8: **Question Selection is Forward-Looking**

**Rule:**
```
Question Selector ⇢ Thinking Profiler (reads aged signals only)
Question Selector → Student Interface (produces next question)
Question Selector ⇏ Validity Checker (forbidden)
Question Selector ⇏ Guidance Composer (forbidden)
```

**Explanation:**  
Question Selector uses old patterns to choose new questions. It never reacts to current performance.

**Enforcement:**  
Question Selector has a temporal delay—it cannot access signals less than one session old.

---

### Dependency Rule 9: **Session Guardian is the Enforcer**

**Rule:**
```
Session Guardian → All Services (monitors and enforces)
All Services ⇏ Session Guardian (cannot override enforcement)
```

**Explanation:**  
Session Guardian enforces lifecycle rules. Nothing can bypass it.

**Enforcement:**  
All data access goes through Session Guardian. Direct access to storage is forbidden.

---

## SECTION IV: COMMUNICATION PROHIBITIONS

These are **absolute bans** on information flow.

---

### Prohibition 1: **Profiling Must Never Influence Real-Time Evaluation**

**What is Forbidden:**
```
Thinking Profiler ⇏ Validity Checker
Thinking Profiler ⇏ Guidance Composer
```

**Reason:**  
Evaluation must be fair to all students. If profiling influences real-time judgment, bias creeps in.

**Structural Enforcement:**  
Thinking Profiler operates on a delayed batch schedule. It has no real-time interfaces.

---

### Prohibition 2: **Evaluation Must Never Rewrite Profiling**

**What is Forbidden:**
```
Validity Checker ⇏ Thinking Profiler (write access)
Guidance Composer ⇏ Thinking Profiler (write access)
```

**Reason:**  
Profiling extracts patterns from reasoning graphs, not from evaluation outcomes. Mixing them creates circular reasoning.

**Structural Enforcement:**  
Validity Checker and Guidance Composer have no write interfaces to Thinking Profiler.

---

### Prohibition 3: **Student Feedback Must Never Expose Internal Signals**

**What is Forbidden:**
```
Progress Narrator ⇏ Thinking Profiler (read access to signals)
Guidance Composer ⇏ Thinking Profiler (read access)
Student Interface ⇏ Thinking Profiler (read access)
```

**Reason:**  
Internal signals are system-only. Students must never discover they are being profiled.

**Structural Enforcement:**  
Thinking Profiler is behind an access wall. Only Question Selector sees its outputs, and only in delayed, non-identifiable form.

---

### Prohibition 4: **Raw Input Must Never Be Modified**

**What is Forbidden:**
```
All Services ⇏ Interaction Capture (write after creation)
```

**Reason:**  
Truth preservation. If we change what the student said, we lose integrity.

**Structural Enforcement:**  
Interaction Capture is write-once. All services have read-only access.

---

### Prohibition 5: **Guidance Must Never Reveal Expected Answers**

**What is Forbidden:**
```
Guidance Composer must not access "correct answer" databases
Guidance Composer must not generate step-by-step solutions
```

**Reason:**  
Guidance is scaffolding, not instruction. Revealing answers short-circuits learning.

**Structural Enforcement:**  
Guidance Composer has access to reasoning patterns and error types, but not to solution templates.

---

### Prohibition 6: **Question Selection Must Never Create Sorting**

**What is Forbidden:**
```
Question Selector must not use profiling signals to limit student access to topics
Question Selector must not create "ability-based tracks"
```

**Reason:**  
Adaptive selection must serve exploration, not pigeonholing.

**Structural Enforcement:**  
Question Selector uses signals to weight emphasis, not to exclude topics. All students must eventually see all question types.

---

### Prohibition 7: **Session Data Must Never Leak Across Sessions Without Decay**

**What is Forbidden:**
```
Session Guardian must not allow perpetual storage of raw reasoning graphs
Session Guardian must not allow profiles to ossify
```

**Reason:**  
Students must feel free to have "bad days" without permanent record.

**Structural Enforcement:**  
Session Guardian enforces decay schedules. Old signals fade. Old detailed data is archived or deleted.

---

### Prohibition 8: **Aggregated Insights Must Never Re-Identify Students**

**What is Forbidden:**
```
Aggregation processes must not preserve student identifiers
Aggregation processes must not create patterns specific enough to re-identify
```

**Reason:**  
Anonymization is a one-way door. Once crossed, return is forbidden.

**Structural Enforcement:**  
Aggregation runs on fully stripped data. Session Guardian removes identifiers before data enters aggregation pipeline.

---

## SECTION V: STRUCTURAL ENFORCEMENT MECHANISMS

These are the **architectural guardrails** that make violations difficult.

---

### Mechanism 1: **Interface Segregation**

**Principle:**  
Services expose only the interfaces they need, nothing more.

**Examples:**
- Interaction Capture exposes only `read()`, no `update()` or `delete()`
- Thinking Profiler exposes nothing to student-facing services
- Guidance Composer cannot invoke Thinking Profiler even if it tries

**Effect:**  
Services cannot violate prohibitions because the interfaces don't exist.

---

### Mechanism 2: **Temporal Decoupling**

**Principle:**  
Real-time and historical processes operate on different timescales and cannot synchronize.

**Examples:**
- Thinking Profiler runs in batch mode (nightly or weekly), not per-interaction
- Question Selector uses signals from previous sessions, never current session
- Guidance Composer has no access to future question plans

**Effect:**  
Services cannot create feedback loops because timing prevents it.

---

### Mechanism 3: **Data Visibility Layers**

**Principle:**  
Data is tagged with visibility classifications. Services can only access data at their clearance level.

**Layers:**
1. **Public (Student-Visible):** Questions, hints, progress narratives
2. **Session-Restricted:** Raw input, reasoning graphs for current question
3. **System-Internal:** Behavioral signals, profiling data
4. **Anonymized-Only:** Aggregated trends

**Examples:**
- Progress Narrator can access Layer 1 and controlled parts of Layer 2
- Thinking Profiler can access Layer 2 (historical) and Layer 3
- Guidance Composer can access Layer 1 and Layer 2 (current session only)

**Effect:**  
Services cannot leak data across layers because access controls prevent it.

---

### Mechanism 4: **Immutability by Default**

**Principle:**  
All data is read-only unless explicitly granted write access.

**Examples:**
- Raw input: write-once by Interaction Capture, read-only for all others
- Reasoning graphs: write-once by Reasoning Mapper, read-only downstream
- Delivered hints: write-once by Guidance Composer, read-only for audit

**Effect:**  
Services cannot corrupt data because mutation is disabled by default.

---

### Mechanism 5: **Audit Trail Enforcement**

**Principle:**  
Every access, transformation, and decision is logged with justification.

**Examples:**
- Validity Checker logs which rule flagged which step
- Guidance Composer logs which hint was selected and why
- Question Selector logs which signals influenced selection

**Effect:**  
If a violation occurs, the audit trail reveals it. Accountability discourages misuse.

---

### Mechanism 6: **Decay and Forgetting**

**Principle:**  
Data that becomes stale is automatically degraded or deleted.

**Examples:**
- Ephemeral data (raw responses) deleted after session ends
- Behavioral signals decay exponentially (older patterns fade)
- Detailed reasoning graphs archived and summarized after 90 days

**Effect:**  
Students cannot be haunted by old mistakes forever. The system forgets over time.

---

## SECTION VI: FAILURE MODE ANALYSIS

What happens if a service violates its boundaries?

---

### Failure Mode 1: **Thinking Profiler Influences Real-Time Guidance**

**Symptom:**  
Students with certain patterns receive different hints for the same error.

**Constitutional Violation:**  
Evaluation must be fair. Profiling-based bias is forbidden.

**Structural Prevention:**
- Thinking Profiler has no real-time interfaces
- Guidance Composer cannot invoke Thinking Profiler
- Temporal decoupling prevents synchronization

**If Violation Occurs:**  
System must reject the guidance and flag the violation for review.

---

### Failure Mode 2: **Student-Facing Narrative Exposes Internal Signals**

**Symptom:**  
Progress Narrator says "You often skip assumption validation."

**Constitutional Violation:**  
Internal signals must never be exposed. No labels.

**Structural Prevention:**
- Progress Narrator has no access to Thinking Profiler
- Session Guardian blocks signal exposure
- Audit trail reveals if narrator accesses forbidden data

**If Violation Occurs:**  
Narrative must be withheld, and the access path must be severed.

---

### Failure Mode 3: **Question Selector Creates Ability Tracks**

**Symptom:**  
Students with certain signals are never shown advanced questions.

**Constitutional Violation:**  
Question selection must serve exploration, not sorting.

**Structural Prevention:**
- Question Selector uses signals for weighting, not exclusion
- All students must eventually encounter all question types
- Audit trail shows question distribution across signal patterns

**If Violation Occurs:**  
Question selection algorithm must be revised to ensure universal access.

---

### Failure Mode 4: **Raw Input is Modified**

**Symptom:**  
Downstream services see a "cleaned" version of student input.

**Constitutional Violation:**  
Truth preservation. Raw input is sacred.

**Structural Prevention:**
- Interaction Capture is write-once
- All services have read-only access
- Audit trail shows if modification is attempted

**If Violation Occurs:**  
Modified data must be discarded, and the violating service must be disabled.

---

### Failure Mode 5: **Validity Checker Rewrites Reasoning Graphs**

**Symptom:**  
Reasoning Mapper's output is altered by Validity Checker.

**Constitutional Violation:**  
Reasoning Mapper produces structure. Validity Checker reads it. No mutations allowed.

**Structural Prevention:**
- Reasoning graphs are immutable after creation
- Validity Checker has read-only access
- Audit trail reveals write attempts

**If Violation Occurs:**  
Validity Check result must be invalidated, and the access path must be closed.

---

## SECTION VII: DESIGN DECISION TESTS

Before implementing any feature, apply these tests:

---

### Test 1: **The Trust Test**

**Question:**  
If the student knew exactly how this feature worked, would they still trust the system?

**Pass Criteria:**  
Yes, or the student would understand why it's hidden (e.g., profiling is invisible to prevent self-consciousness).

**Fail Criteria:**  
The student would feel manipulated, judged, or tracked.

---

### Test 2: **The Bypass Test**

**Question:**  
Can a developer bypass this boundary without triggering an error or audit flag?

**Pass Criteria:**  
No. Violations are structurally impossible or immediately detectable.

**Fail Criteria:**  
Yes, with clever coding or by exploiting gaps in enforcement.

---

### Test 3: **The Growth Test**

**Question:**  
Does this feature allow students to change, or does it lock them into patterns?

**Pass Criteria:**  
Patterns decay, signals are reversible, students can outgrow old behaviors.

**Fail Criteria:**  
Patterns ossify, students are tracked into ability buckets.

---

### Test 4: **The Audit Test**

**Question:**  
If we review the logs, can we explain every decision in terms of constitutional principles?

**Pass Criteria:**  
Yes. Every choice has a justification rooted in guidance, not judgment.

**Fail Criteria:**  
Decisions are opaque, unexplainable, or contradict stated principles.

---

### Test 5: **The Adversarial AI Test**

**Question:**  
If a future, more powerful AI ran this system, could it weaponize the architecture?

**Pass Criteria:**  
No. Structural boundaries prevent misuse even with advanced capabilities.

**Fail Criteria:**  
A smarter AI could exploit the architecture to sort, label, or manipulate students.

---

## SECTION VIII: CONSTITUTIONAL ALIGNMENT

Every service, dependency, and prohibition in this document is derived from the parent constitution (00-SYSTEM-CONSTITUTION.md).

**Alignment Summary:**

| Constitutional Tenet | Architectural Enforcement |
|----------------------|---------------------------|
| Evaluation is step-aware, not outcome-aware | Reasoning Mapper and Validity Checker are separate services |
| Guidance hierarchy (Guidance > Feedback > Correction) | Guidance Composer operates independently of evaluation |
| Partial correctness is sacred | Validity Checker marks first error, preserves valid steps |
| Error awareness, not punishment | Guidance Composer generates hints, not judgments |
| No labels, ever | Thinking Profiler produces signals, not categories; never exposed |
| No scores, ranks, or grades | Progress Narrator uses counts and narratives, not metrics |
| Hidden profiling, zero exposure | Thinking Profiler has no student-facing interfaces |
| Student trust over system insight | Session Guardian enforces visibility layers |

---

## CONCLUSION

This architectural definition establishes **structural discipline** that prevents constitutional violations.

**Key Enforcements:**

✓ **Services have single, clear responsibilities**  
✓ **Data flows forward only; no backward mutations**  
✓ **Dependencies are one-way; callbacks are forbidden**  
✓ **Profiling and evaluation are decoupled**  
✓ **Student-facing components cannot access internal signals**  
✓ **Immutability and decay are enforced**  
✓ **Violations trigger audit flags**

**Guiding Principle:**  
If a junior engineer can accidentally violate student safety, the architecture has failed.

This document makes violations **structurally difficult**, not just **procedurally discouraged**.

---

**End of Architectural Boundaries Document**

---

## APPENDIX: ARCHITECTURAL REVIEW CHECKLIST

Before building any service, verify:

- [ ] Does this service have exactly one responsibility?
- [ ] Can this service call only allowed dependencies?
- [ ] Is data immutable after this service writes it?
- [ ] Are visibility layers respected?
- [ ] Are temporal decoupling rules followed?
- [ ] Would violations trigger audit flags?
- [ ] Does this pass the Trust Test?
- [ ] Does this pass the Bypass Test?
- [ ] Does this pass the Growth Test?
- [ ] Does this pass the Adversarial AI Test?

If any answer is "no," revise before proceeding.

---

**Document Control:**  
This document must be consulted before any implementation planning begins.

# STRUCTURAL CONTRACTS

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** Non-Executable Enforcement Rules  
**Parent Documents:** 00-SYSTEM-CONSTITUTION.md, 01-ARCHITECTURAL-BOUNDARIES.md

---

## PREAMBLE

This document defines **binding contracts** that all implementations must obey.

These are not guidelines. These are **invariants**.

**Purpose:**  
Prevent accidental coupling, preserve cognitive integrity, protect students from exposure or labeling.

**Enforcement:**  
Any implementation that violates these contracts must be rejected, regardless of functionality or performance gains.

---

## SECTION I: INPUT CONTRACTS

These rules define what each component is allowed to receive.

---

### Contract I.1: **Interaction Capture Input**

**Allowed Input Types:**
- Raw user interface events
- Unprocessed text, selections, drawings, voice recordings
- Device metadata
- Timestamps

**Required Properties:**
- Must be immutable immediately upon capture
- Must be timestamped at moment of creation
- Must include question context identifier
- Must include session identifier

**Forbidden Properties:**
- No interpretations
- No correctness indicators
- No quality assessments
- No comparisons to other inputs
- No student identity labels (use anonymous session identifiers only)

**Explicit Rules:**
- Input must be captured exactly as provided, with no normalization
- Typos, grammar errors, and ambiguities must be preserved
- No filtering or sanitization that changes semantic meaning
- No enrichment with external data at capture time

**Rationale:**  
Raw truth is the foundation. Modification at input destroys integrity.

---

### Contract I.2: **Intent Interpreter Input**

**Allowed Input Types:**
- Immutable raw input records from Interaction Capture
- Question context (what was asked, in what form)
- Domain vocabulary models
- Language parsing models

**Required Properties:**
- Raw input must arrive unmodified
- Question context must include expected response format
- Input must be accompanied by session context (not student identity)

**Forbidden Properties:**
- No expected answers
- No correctness criteria
- No behavioral signals from profiling
- No historical performance data
- No student labels or categories

**Explicit Rules:**
- Intent Interpreter must not receive information about what answer is correct
- Intent Interpreter must not know if this is the student's first or hundredth attempt
- Intent Interpreter must not receive hints about student ability

**Rationale:**  
Interpretation must be unbiased. Knowledge of correctness introduces judgment.

---

### Contract I.3: **Reasoning Mapper Input**

**Allowed Input Types:**
- Interpreted intent structures from Intent Interpreter
- Domain reasoning models (what constitutes a logical step in this domain)
- Question structure (expected reasoning path, not expected answer)

**Required Properties:**
- Interpreted intent must be immutable
- Domain models must be general, not student-specific
- Question structure must describe valid reasoning patterns, not single correct paths

**Forbidden Properties:**
- No correctness evaluations
- No student profiles or behavioral signals
- No error markers or validity flags
- No comparison to other students' reasoning

**Explicit Rules:**
- Reasoning Mapper must receive only structure, never judgment
- Reasoning Mapper must not know if the reasoning is correct
- Reasoning Mapper must decompose all reasoning, valid or invalid, identically

**Rationale:**  
Structure analysis must be neutral. Knowing correctness skews decomposition.

---

### Contract I.4: **Validity Checker Input**

**Allowed Input Types:**
- Immutable reasoning graphs from Reasoning Mapper
- Domain correctness rules
- Expected reasoning patterns (multiple valid paths allowed)

**Required Properties:**
- Reasoning graphs must be complete step-by-step breakdowns
- Correctness rules must be versioned and timestamped
- Rules must allow for multiple valid reasoning approaches

**Forbidden Properties:**
- No student behavioral signals
- No historical error patterns for this student
- No difficulty ratings or question classifications
- No knowledge of how many attempts the student has made

**Explicit Rules:**
- Validity Checker must evaluate reasoning in isolation from student history
- Validity Checker must apply the same rules to all students
- Validity Checker must not receive personalized thresholds

**Rationale:**  
Evaluation must be fair. Personalization happens elsewhere, not in judgment.

---

### Contract I.5: **Guidance Composer Input**

**Allowed Input Types:**
- Error location markers from Validity Checker
- Reasoning graphs from Reasoning Mapper
- Hint history for current session only
- Aggregated hint effectiveness patterns (not student-specific)

**Required Properties:**
- Error locations must specify first point of deviation
- Reasoning graphs must preserve valid steps before error
- Hint history must be session-scoped, not cross-session
- Effectiveness patterns must be anonymized aggregates

**Forbidden Properties:**
- No individual student profiles
- No behavioral signals from Thinking Profiler
- No expected answers or solution templates
- No historical performance across sessions

**Explicit Rules:**
- Guidance Composer must not know the student's long-term patterns
- Guidance Composer must not receive information about student ability
- Guidance Composer must generate hints from error context only, not from profile

**Rationale:**  
Guidance must be fair and context-specific. Profile-based hints create inequality.

---

### Contract I.6: **Thinking Profiler Input**

**Allowed Input Types:**
- Historical reasoning graphs (never current session)
- Historical error patterns (never current session)
- Temporal decay parameters
- Minimum pattern frequency thresholds

**Required Properties:**
- All input must be from completed sessions only
- Input must be at least one session old (temporal firewall)
- Input must include timestamps for decay calculations

**Forbidden Properties:**
- No real-time reasoning graphs
- No current session data
- No student identity beyond anonymous session linkage
- No educator annotations or labels

**Explicit Rules:**
- Thinking Profiler must never process data from active sessions
- Thinking Profiler must operate on batch schedules, not event triggers
- Thinking Profiler must not receive guidance effectiveness for individual students in real-time

**Rationale:**  
Profiling must be delayed to prevent real-time bias. Temporal isolation is structural protection.

---

### Contract I.7: **Progress Narrator Input**

**Allowed Input Types:**
- Interaction counts (number of questions attempted, topics explored)
- Self-correction events (when student fixed their own reasoning)
- Topic diversity metrics (breadth of exploration)
- Session completion indicators

**Required Properties:**
- All inputs must be counts or flags, never scores
- All inputs must be student-specific but non-comparative
- All inputs must be temporally bounded (this week, this month)

**Forbidden Properties:**
- No behavioral signals from Thinking Profiler
- No error rates or correctness percentages
- No rankings or comparisons to other students
- No labels or categories

**Explicit Rules:**
- Progress Narrator must not receive profiling data
- Progress Narrator must not know if errors are improving or worsening
- Progress Narrator must not receive performance metrics

**Rationale:**  
Narrative must encourage without quantifying. Access to signals would leak judgments.

---

### Contract I.8: **Question Selector Input**

**Allowed Input Types:**
- Aged behavioral signals from Thinking Profiler (minimum one session old)
- Topic interaction history (which domains explored, not performance)
- Exploration diversity targets (ensure breadth)
- Question pool metadata (topics, reasoning types)

**Required Properties:**
- Signals must be decayed based on age
- Topic history must show engagement, not correctness
- Diversity targets must prevent topic repetition

**Forbidden Properties:**
- No real-time error patterns
- No current session profiling data
- No difficulty ratings based on student ability
- No success rate predictions

**Explicit Rules:**
- Question Selector must not use current session data
- Question Selector must not create ability-based tracks
- Question Selector must ensure all students eventually see all question types

**Rationale:**  
Adaptive selection must serve exploration, not sorting. Real-time data creates reactive filtering.

---

### Contract I.9: **Session Guardian Input**

**Allowed Input Types:**
- Data lifecycle policies
- Access control rules
- Session state markers
- Data classification tags

**Required Properties:**
- Policies must be explicit and versioned
- Rules must define allowed and forbidden access paths
- Session markers must trigger automatic cleanup

**Forbidden Properties:**
- No discretionary overrides
- No "emergency access" bypass mechanisms
- No backdoors for debugging that circumvent visibility layers

**Explicit Rules:**
- Session Guardian must enforce rules mechanically, without judgment
- Session Guardian must not allow components to request exemptions
- Session Guardian must log all access attempts, allowed and denied

**Rationale:**  
Enforcement must be automatic. Human override introduces bias and leakage risk.

---

## SECTION II: OUTPUT CONTRACTS

These rules define what each component is allowed to emit.

---

### Contract II.1: **Interaction Capture Output**

**Nature of Output:**  
Immutable raw records.

**Allowed Consumers:**
- Intent Interpreter
- Session Guardian (for lifecycle management)

**Forbidden Consumers:**
- Validity Checker
- Guidance Composer
- Thinking Profiler
- Progress Narrator
- Question Selector
- Student Interface

**Explicit Rules:**
- Output must be write-once, read-many
- Output must never be modified after creation
- Output must not include any derived information (no timestamps added later, no tags)

**Rationale:**  
Raw input is the source of truth. It must not be polluted by downstream interpretation.

---

### Contract II.2: **Intent Interpreter Output**

**Nature of Output:**  
Descriptive structures representing parsed meaning.

**Allowed Consumers:**
- Reasoning Mapper

**Forbidden Consumers:**
- Validity Checker (must not skip Reasoning Mapper)
- Guidance Composer
- Thinking Profiler
- Progress Narrator
- Question Selector
- Student Interface

**Explicit Rules:**
- Output must not include correctness judgments
- Output must not include ambiguity resolutions if ambiguity is fundamental
- Output must preserve uncertainty where it exists
- Output must be frozen once produced

**Rationale:**  
Intent interpretation is hypothesis generation. Downstream stages must not conflate hypothesis with fact.

---

### Contract II.3: **Reasoning Mapper Output**

**Nature of Output:**  
Structural graphs describing logical steps, assumptions, and transitions.

**Allowed Consumers:**
- Validity Checker
- Thinking Profiler (historical access only)

**Forbidden Consumers:**
- Intent Interpreter (no feedback loop)
- Guidance Composer (must receive error markers, not raw graphs)
- Progress Narrator
- Question Selector
- Student Interface

**Explicit Rules:**
- Output must not include correctness flags
- Output must represent reasoning as-is, not idealized or corrected
- Output must be immutable once created
- Output must be versioned if student revises answer

**Rationale:**  
Reasoning structure is descriptive, not evaluative. Validity checking happens separately.

---

### Contract II.4: **Validity Checker Output**

**Nature of Output:**  
Analytical markers indicating first point of reasoning failure.

**Allowed Consumers:**
- Guidance Composer

**Forbidden Consumers:**
- Intent Interpreter
- Reasoning Mapper
- Thinking Profiler (must derive patterns from reasoning graphs, not error markers)
- Progress Narrator
- Question Selector
- Student Interface (no direct exposure of error locations)

**Explicit Rules:**
- Output must mark first error only, not all errors
- Output must preserve validity boundaries (steps before error)
- Output must not include correction suggestions
- Output must not include explanations

**Rationale:**  
Error localization is diagnostic, not prescriptive. Treatment happens elsewhere.

---

### Contract II.5: **Guidance Composer Output**

**Nature of Output:**  
Student-facing hints and reflection prompts.

**Allowed Consumers:**
- Student Interface
- Session Guardian (for hint history logging)

**Forbidden Consumers:**
- Validity Checker (no feedback influence)
- Thinking Profiler (no real-time profile updates based on hint delivery)
- Progress Narrator (hints are not achievements)
- Question Selector (hint usage does not influence question choice)

**Explicit Rules:**
- Output must not reveal answers
- Output must not include judgmental language
- Output must be graduated (increasing specificity across attempts)
- Output must be logged as delivered, never revised

**Rationale:**  
Guidance is scaffolding. It must not leak into evaluation or profiling.

---

### Contract II.6: **Thinking Profiler Output**

**Nature of Output:**  
Behavioral pattern signals (non-categorical, non-judgmental).

**Allowed Consumers:**
- Question Selector (with temporal delay)

**Forbidden Consumers:**
- Intent Interpreter
- Reasoning Mapper
- Validity Checker
- Guidance Composer
- Progress Narrator
- Student Interface
- Any student-facing component

**Explicit Rules:**
- Output must not include labels or categories
- Output must not be exposed to real-time processes
- Output must decay over time (older signals fade)
- Output must not be used to exclude students from content

**Rationale:**  
Profiling is invisible personalization. It must never leak into student experience.

---

### Contract II.7: **Progress Narrator Output**

**Nature of Output:**  
Encouraging narratives about exploration and growth.

**Allowed Consumers:**
- Student Interface

**Forbidden Consumers:**
- Thinking Profiler (narratives do not feed back into profiling)
- Question Selector (narratives do not influence question choice)
- Validity Checker
- Guidance Composer

**Explicit Rules:**
- Output must use qualitative language, never quantitative
- Output must not compare students to each other
- Output must not expose internal signals
- Output must not create competitive pressure

**Rationale:**  
Narrative motivates without judging. It must not become a metric.

---

### Contract II.8: **Question Selector Output**

**Nature of Output:**  
Next question recommendation.

**Allowed Consumers:**
- Student Interface

**Forbidden Consumers:**
- Thinking Profiler (question selection does not update profiles)
- Progress Narrator (question choice is not an achievement)
- Guidance Composer (question selection does not influence current guidance)

**Explicit Rules:**
- Output must not reveal why question was chosen
- Output must not create predictable patterns that students can game
- Output must ensure topic diversity
- Output must not exclude any student from any topic permanently

**Rationale:**  
Question selection must feel exploratory, not algorithmic. Students must not sense they are being sorted.

---

### Contract II.9: **Session Guardian Output**

**Nature of Output:**
- Access control enforcement results
- Data lifecycle actions (deletions, archiving, decay)
- Audit logs

**Allowed Consumers:**
- All components (for access decisions)
- System auditors (for compliance review)

**Forbidden Consumers:**
- Student Interface (students do not see enforcement logs)

**Explicit Rules:**
- Output must be mechanical, not discretionary
- Output must log all access attempts, including denials
- Output must not allow retroactive data recovery after deletion

**Rationale:**  
Enforcement must be transparent to system designers, opaque to students.

---

## SECTION III: IMMUTABILITY CONTRACTS

These rules define what can and cannot change after creation.

---

### Contract III.1: **Raw Submissions are Immutable Forever**

**Applies To:**  
All captured student input.

**Rule:**  
Once written by Interaction Capture, raw input must never be modified, corrected, normalized, or deleted before archival schedule.

**Why This Matters:**  
If raw input changes, all downstream reasoning becomes suspect. Truth preservation requires immutability.

**Enforcement:**
- Interaction Capture writes once
- All consumers have read-only access
- Modification attempts must trigger system errors

---

### Contract III.2: **Interpreted Intent is Immutable Once Published**

**Applies To:**  
Parsed intent structures from Intent Interpreter.

**Rule:**  
Once Intent Interpreter produces an interpretation, it must not be revised unless the student provides new input.

**Why This Matters:**  
Reasoning Mapper depends on stable interpretation. Changing interpretation invalidates all downstream analysis.

**Enforcement:**
- Intent structures are versioned
- New interpretations create new versions, not mutations
- Reasoning Mapper consumes specific versions, not "latest"

**Exception:**  
If student provides clarification, a new interpretation is created with linkage to original.

---

### Contract III.3: **Reasoning Graphs are Append-Only**

**Applies To:**  
Step-by-step reasoning breakdowns.

**Rule:**  
Reasoning graphs may be extended if student continues reasoning, but existing steps must never be altered.

**Why This Matters:**  
Validity Checker marks error locations by step index. If steps change, markers become invalid.

**Enforcement:**
- Reasoning graphs are versioned snapshots
- Student revisions create new graph versions
- Old versions remain accessible for audit

---

### Contract III.4: **Error Markers are Immutable Once Set**

**Applies To:**  
Validity boundaries and error locations.

**Rule:**  
Once Validity Checker marks an error location, that judgment must not change unless correctness rules themselves are updated.

**Why This Matters:**  
Students may revisit questions. Evaluation must be consistent across time.

**Enforcement:**
- Error markers are timestamped and versioned
- Rule updates create new versions, not retroactive changes
- Old evaluations remain visible with notation "evaluated under rule version X"

**Exception:**  
If domain correctness rules are corrected (e.g., a question was wrong), old evaluations are marked as "invalidated by rule correction" but not deleted.

---

### Contract III.5: **Delivered Hints are Immutable Forever**

**Applies To:**  
All hints, prompts, and guidance delivered to students.

**Rule:**  
Once a hint is delivered, it must not be revised, deleted, or hidden from history.

**Why This Matters:**  
Students may refer back to hints. Changing them creates confusion and erodes trust.

**Enforcement:**
- Hints are logged as delivered
- Hint history is read-only
- No "undo" or "recall" mechanism exists

---

### Contract III.6: **Behavioral Signals are Transient with Decay**

**Applies To:**  
Profiling outputs from Thinking Profiler.

**Rule:**  
Behavioral signals must decay exponentially over time. Older patterns fade. Signals are not permanent identity markers.

**Why This Matters:**  
Students must be allowed to grow. Permanent profiles become self-fulfilling prophecies.

**Enforcement:**
- Signals have half-life parameters
- Thinking Profiler recalculates signals with decay on each run
- Signals below threshold are dropped, not archived

**Exception:**  
Raw reasoning graphs that feed profiling are archived separately for system learning, but are not signals themselves.

---

### Contract III.7: **Progress Narratives are Append-Only History**

**Applies To:**  
Student-facing progress statements.

**Rule:**  
Narratives accumulate over time. Old narratives are not revised or deleted.

**Why This Matters:**  
Students must see their journey. Retrospective editing destroys authenticity.

**Enforcement:**
- Narratives are timestamped
- Narrative history is chronological and uneditable
- Students can view past narratives to see growth

---

### Contract III.8: **Aggregated Insights are Immutable Once Published**

**Applies To:**  
System-level trends and effectiveness metrics.

**Rule:**  
Once aggregated data is published for system improvement, it must not be retroactively altered.

**Why This Matters:**  
System evolution must be traceable. Changing historical metrics obscures what was learned when.

**Enforcement:**
- Aggregation results are versioned
- New data creates new versions, not updates
- Old versions remain accessible for historical analysis

---

## SECTION IV: DEPENDENCY CONTRACTS

These rules define allowed and forbidden dependencies.

---

### Contract IV.1: **Forward Flow Only**

**Rule:**  
Data flows in one direction: Capture → Interpretation → Mapping → Validation → Guidance.

**Allowed:**
```
Interaction Capture → Intent Interpreter → Reasoning Mapper → Validity Checker → Guidance Composer
```

**Forbidden:**
```
Guidance Composer ↛ Validity Checker
Validity Checker ↛ Reasoning Mapper
Reasoning Mapper ↛ Intent Interpreter
Intent Interpreter ↛ Interaction Capture
```

**Enforcement:**  
Components downstream in the flow must not invoke components upstream.

---

### Contract IV.2: **Profiling is Side-Channel Only**

**Rule:**  
Thinking Profiler operates on historical data in parallel to the main flow. It must never influence real-time evaluation or guidance.

**Allowed:**
```
Reasoning Mapper (historical) → Thinking Profiler → Question Selector
Validity Checker (historical) → Thinking Profiler → Question Selector
```

**Forbidden:**
```
Thinking Profiler ↛ Validity Checker
Thinking Profiler ↛ Guidance Composer
Thinking Profiler ↛ Intent Interpreter
Thinking Profiler ↛ Progress Narrator
```

**Enforcement:**  
Thinking Profiler has no real-time interfaces. It runs on batch schedules only.

---

### Contract IV.3: **Evaluation Must Not Reinterpret**

**Rule:**  
Validity Checker must not call back to Intent Interpreter to revise meaning.

**Forbidden:**
```
Validity Checker ↛ Intent Interpreter
```

**Why This Matters:**  
If evaluation can reinterpret input, bias creeps in. "I think the student meant this" becomes "I'll evaluate the answer I wanted."

**Enforcement:**  
Validity Checker has no write or invocation access to Intent Interpreter.

---

### Contract IV.4: **Guidance Must Not Rewrite Evaluation**

**Rule:**  
Guidance Composer must not change error markers from Validity Checker.

**Forbidden:**
```
Guidance Composer ↛ Validity Checker (write)
```

**Why This Matters:**  
If guidance can change what's considered an error, evaluation becomes inconsistent.

**Enforcement:**  
Guidance Composer has read-only access to error markers.

---

### Contract IV.5: **Narration Must Not Access Profiling**

**Rule:**  
Progress Narrator must not read behavioral signals from Thinking Profiler.

**Forbidden:**
```
Progress Narrator ↛ Thinking Profiler
```

**Why This Matters:**  
If narratives expose profiling, students discover they are being tracked.

**Enforcement:**  
Progress Narrator and Thinking Profiler have no shared interfaces.

---

### Contract IV.6: **Question Selection Must Not Influence Current Session**

**Rule:**  
Question Selector must not access current session data.

**Forbidden:**
```
Question Selector ↛ Intent Interpreter (current)
Question Selector ↛ Reasoning Mapper (current)
Question Selector ↛ Validity Checker (current)
```

**Why This Matters:**  
If question selection reacts to current performance, it creates reactive sorting.

**Enforcement:**  
Question Selector has temporal firewall—minimum one session delay on all data access.

---

### Contract IV.7: **Session Guardian is One-Way Enforcer**

**Rule:**  
Session Guardian enforces rules on all components, but components must not call Session Guardian to request exemptions.

**Allowed:**
```
Session Guardian → All Components (enforcement)
```

**Forbidden:**
```
All Components ↛ Session Guardian (override requests)
```

**Why This Matters:**  
If components can negotiate with enforcement, rules erode.

**Enforcement:**  
Session Guardian has no inbound request interfaces for rule changes. Rules are policy-driven, not negotiated.

---

## SECTION V: INTERPRETATION VS JUDGMENT BOUNDARY

This section separates descriptive from evaluative processes.

---

### Contract V.1: **Profiling May Interpret, Never Judge**

**Rule:**  
Thinking Profiler may describe patterns ("often skips assumption validation") but must never judge ability ("weak at logical reasoning").

**Allowed:**
- Behavioral descriptions (what the student does)
- Frequency patterns (how often a behavior occurs)
- Temporal trends (is behavior changing over time)

**Forbidden:**
- Ability labels (strong, weak, advanced, remedial)
- Cognitive categories (visual learner, logical thinker)
- Predictive judgments (will succeed, will struggle)

**Enforcement:**  
Thinking Profiler output must pass a label detection filter. Outputs containing categorical judgments must be rejected.

---

### Contract V.2: **Evaluation May Judge, Never Reinterpret**

**Rule:**  
Validity Checker may mark reasoning as invalid but must not reinterpret what the student meant.

**Allowed:**
- Correctness judgments (this step is invalid)
- Validity boundaries (reasoning was sound until step X)
- Error type classification (for internal use only)

**Forbidden:**
- Intent reinterpretation ("I think the student meant Y instead of X")
- Assumption injection ("The student must have assumed Z")
- Charitable reading that changes meaning

**Enforcement:**  
Validity Checker must consume reasoning graphs as-is. It has no access to raw input for reinterpretation.

---

### Contract V.3: **Aggregation May Summarize, Never Reclassify**

**Rule:**  
Aggregated insights may report trends but must not impose new categories on student behavior.

**Allowed:**
- Frequency summaries (60% of students skip step X)
- Temporal trends (errors in domain Y are decreasing)
- Effectiveness metrics (hint type A leads to self-correction more often than B)

**Forbidden:**
- Student typologies (Type 1 thinkers vs Type 2 thinkers)
- Ability clustering (high performers vs low performers)
- Predictive models (students with pattern X will fail challenge Y)

**Enforcement:**  
Aggregation must report on behaviors, not create new labels for students.

---

### Contract V.4: **Narration May Encourage, Never Diagnose**

**Rule:**  
Progress Narrator may celebrate exploration but must never diagnose thinking style or ability.

**Allowed:**
- Activity descriptions ("You explored 5 topics this week")
- Self-correction recognition ("You caught your own error today")
- Exploration breadth ("You've tried three approaches to this problem")

**Forbidden:**
- Cognitive diagnoses ("You are a visual thinker")
- Ability assessments ("You are strong at algebra")
- Style prescriptions ("You learn best by X")

**Enforcement:**  
Progress Narrator output must pass a judgment filter. Diagnostic language must be rejected.

---

## SECTION VI: EXPOSURE & VISIBILITY CONTRACTS

These rules define what students and others can see.

---

### Contract VI.1: **Students Must NEVER See Profiling Signals**

**Forbidden Exposures:**
- Behavioral patterns
- Frequency counts of error types
- Profiling confidence scores
- Pattern decay schedules
- Any internal signal or metric

**Why This Matters:**  
If students see profiling data, they become self-conscious and may game the system.

**Enforcement:**  
Thinking Profiler outputs are tagged as system-internal. Session Guardian blocks all student-facing components from accessing them.

---

### Contract VI.2: **Students Must See Only Guidance and Narrative**

**Allowed Exposures:**
- Questions
- Hints and reflection prompts
- Progress narratives (qualitative, encouraging)
- Exploration breadth indicators

**Forbidden Exposures:**
- Error type classifications
- Correctness scores
- Reasoning graph internals
- Validity boundaries
- Hint effectiveness metrics

**Why This Matters:**  
Students must experience learning, not measurement.

**Enforcement:**  
Student Interface has access only to Guidance Composer and Progress Narrator outputs.

---

### Contract VI.3: **Educators May See Aggregated Trends Only**

**Allowed Exposures:**
- Anonymous cross-student patterns
- Question effectiveness metrics
- Common error types by topic
- Hint effectiveness summaries

**Forbidden Exposures:**
- Individual student profiles
- Identifiable reasoning patterns
- Real-time profiling signals for specific students
- Comparative rankings

**Why This Matters:**  
Educators need system insight, not surveillance tools.

**Enforcement:**  
Educator interfaces access only fully anonymized aggregation outputs.

---

### Contract VI.4: **System Designers May See Everything, But Anonymized**

**Allowed Exposures:**
- All internal data structures (for debugging and improvement)
- Profiling signal details (for algorithm tuning)
- Error localization logic (for correctness rule refinement)

**Forbidden Exposures:**
- Student-identifiable data outside secure audit contexts
- Real-time surveillance dashboards
- Predictive rankings or ability forecasts

**Why This Matters:**  
System improvement requires visibility, but student privacy requires anonymization.

**Enforcement:**  
Designer tools access data stripped of student identifiers. Re-identification is forbidden.

---

### Contract VI.5: **No Labels, No Permanent Cognitive Identities**

**Rule:**  
No interface, internal or external, may display student labels based on reasoning patterns.

**Forbidden Language:**
- "Weak at X"
- "Strong at Y"
- "Logical thinker"
- "Visual learner"
- "Struggles with Z"
- "Advanced"
- "Remedial"

**Allowed Language:**
- "Explored topic X"
- "Attempted reasoning approach Y"
- "Self-corrected on problem Z"

**Why This Matters:**  
Labels become identity. Identity constrains possibility.

**Enforcement:**  
All outputs must pass language filters that reject categorical labels.

---

### Contract VI.6: **No Direct Signal Exposure in Any Interface**

**Rule:**  
Profiling signals must never appear in logs, error messages, debug outputs, or user-facing text.

**Forbidden:**
- "Student profile: [pattern A, pattern B]"
- "Selected question based on signal X"
- "Hint adjusted for behavioral pattern Y"

**Allowed:**
- "Question selected"
- "Hint provided"
- "Progress updated"

**Why This Matters:**  
Accidental exposure in logs or errors can leak profiling to students or educators.

**Enforcement:**  
Session Guardian scrubs all outputs for signal leakage before delivery.

---

## SECTION VII: NON-GOALS (HARD CONSTRAINTS)

These are prohibitions, not aspirations.

---

### Contract VII.1: **This System is NOT a Grading Engine**

**Prohibition:**  
The system must never assign scores, marks, percentages, or grades that determine academic standing.

**Enforcement:**
- No component may produce numeric performance metrics
- No interface may display correctness rates
- No storage may accumulate scoring data

**Violation Detection:**  
If any output contains a percentage, score, or grade, it must be rejected.

---

### Contract VII.2: **This System is NOT a Ranking System**

**Prohibition:**  
The system must never rank students against each other or create leaderboards.

**Enforcement:**
- No component may compare student performance cross-student
- No interface may display relative standings
- No storage may maintain comparative metrics

**Violation Detection:**  
If any output contains words like "rank," "position," "better than," or "percentile," it must be rejected.

---

### Contract VII.3: **This System is NOT a Psychological Diagnosis Tool**

**Prohibition:**  
The system must never diagnose cognitive styles, learning disabilities, or psychological traits.

**Enforcement:**
- No component may produce diagnostic labels
- No interface may suggest clinical categories
- No output may resemble a psychological assessment

**Violation Detection:**  
If any output contains clinical language (ADHD, dyslexia, cognitive deficit, etc.), it must be rejected.

---

### Contract VII.4: **This System is NOT a Behavior Prediction Engine**

**Prohibition:**  
The system must never predict future academic success, career paths, or life outcomes.

**Enforcement:**
- No component may generate forecasts of student ability
- No interface may display "likely to succeed" or similar predictions
- No storage may maintain predictive models tied to students

**Violation Detection:**  
If any output contains predictive language ("will struggle," "is likely to," "has potential for"), it must be rejected.

---

### Contract VII.5: **This System is NOT a Surveillance Tool**

**Prohibition:**  
The system must never be used to monitor students for behavioral control or compliance.

**Enforcement:**
- No component may track off-task behavior
- No interface may display attention metrics
- No alerts may be generated for "suspicious" patterns

**Violation Detection:**  
If any component reports on student attention, focus, or engagement as compliance metrics, it must be rejected.

---

### Contract VII.6: **This System is NOT a Content Delivery Optimization Engine**

**Prohibition:**  
The system must never optimize for completion rates, speed, or efficiency at the expense of depth.

**Enforcement:**
- No component may prioritize throughput over understanding
- No interface may gamify speed or correctness
- No rewards may be granted for fast completion

**Violation Detection:**  
If any output incentivizes rushing or skipping reflection, it must be rejected.

---

## SECTION VIII: REUSABILITY & DECOUPLING CONTRACTS

These rules ensure services are durable and composable.

---

### Contract VIII.1: **Each Responsibility Exists in Exactly One Place**

**Rule:**  
No two components may implement the same decision logic.

**Forbidden:**
- Duplicating interpretation logic in multiple services
- Copying error localization logic across components
- Reimplementing hint generation in different contexts

**Enforcement:**  
Code reviews must flag logic duplication as a structural violation, not a refactor opportunity.

---

### Contract VIII.2: **No Controller Contains Business Logic**

**Rule:**  
Controllers orchestrate only. They do not decide.

**Allowed in Controllers:**
- Service invocation
- Request routing
- Response assembly

**Forbidden in Controllers:**
- Correctness evaluation
- Hint selection logic
- Profile interpretation
- Data transformation beyond format conversion

**Enforcement:**  
Controllers must pass all inputs to services without interpretation. Logic in controllers is a violation.

---

### Contract VIII.3: **Services Are Reusable Across Modes**

**Rule:**  
Services must function identically whether called by:
- Student learning mode
- Professional training mode
- Enterprise skill assessment mode

**Forbidden:**
- Mode-specific logic branches within services
- Different evaluation rules for different user types
- Special case handling based on caller identity

**Enforcement:**  
Services must accept all context explicitly as input. No service may query "who is calling me?"

---

### Contract VIII.4: **Services Must Not Assume Caller Context**

**Rule:**  
Services must never assume:
- Which UI called them
- Which user segment is active
- What workflow is running

**Enforcement:**
- Services must receive all required context as parameters
- Services must not access global state for context
- Services must not make decisions based on caller identity

**Why This Matters:**  
Caller-aware services become tightly coupled and non-reusable.

---

### Contract VIII.5: **Services Return Results Without Side Effects**

**Rule:**  
Service invocations must not trigger hidden updates, logging to external systems, or cross-component notifications.

**Allowed:**
- Returning computed results
- Logging within the service boundary for audit
- Raising errors for invalid inputs

**Forbidden:**
- Updating other services' state
- Sending notifications to external systems
- Triggering workflows in other components

**Enforcement:**  
Services must be pure functions where possible. Side effects must be explicit and isolated.

---

### Contract VIII.6: **Redundant Logic is a Contract Violation**

**Rule:**  
If two components require the same decision logic, that logic must be extracted into a shared service with singular ownership.

**Forbidden:**
- Copying logic "to move faster"
- Reimplementing logic "for performance"
- Divergent implementations "for specific use cases"

**Enforcement:**  
Logic duplication must trigger architectural review and mandatory refactor.

---

### Contract VIII.7: **Controllers Are Replaceable, Services Are Durable**

**Rule:**  
Controllers may be rewritten for new interfaces or paradigms. Services must remain stable.

**Implications:**
- Services define the system's capabilities
- Controllers adapt those capabilities to contexts
- Service interfaces must be versioned and backward-compatible

**Enforcement:**  
Service interface changes require explicit version increments and deprecation periods.

---

### Contract VIII.8: **No Service May Call Itself Recursively Without Explicit Context**

**Rule:**  
If a service must invoke itself, it must pass explicit recursion depth and termination conditions.

**Forbidden:**
- Unbounded recursion
- Implicit recursion through indirect cycles
- Recursion that depends on global state for termination

**Enforcement:**  
Recursion must be explicit, bounded, and auditable.

---

## SECTION IX: VIOLATION CONSEQUENCES

What happens when these contracts are broken?

---

### Consequence IX.1: **Input Contract Violations**

**If a component receives forbidden input:**
- Component must reject the input
- Error must be logged with violation details
- Request must not be processed

**No Exceptions:**  
Performance needs, convenience, or "just this once" are not valid reasons to accept forbidden input.

---

### Consequence IX.2: **Output Contract Violations**

**If a component produces forbidden output:**
- Output must be quarantined
- Consuming components must not receive it
- Audit flag must be raised

**No Exceptions:**  
If output violates contracts, it is unsafe regardless of accuracy.

---

### Consequence IX.3: **Immutability Contract Violations**

**If a component mutates immutable data:**
- Mutation must be reverted
- Dependent computations must be invalidated
- Component must be suspended pending review

**No Exceptions:**  
Immutability is foundational. Violations corrupt system integrity.

---

### Consequence IX.4: **Dependency Contract Violations**

**If a component calls a forbidden dependency:**
- Call must be blocked
- Caller must receive error
- Architectural review must be triggered

**No Exceptions:**  
Forbidden dependencies exist to prevent coupling. Bypassing them destroys structure.

---

### Consequence IX.5: **Exposure Contract Violations**

**If profiling data is exposed to students:**
- Exposure must be logged as a critical incident
- Affected students must be notified
- System must be audited for additional leaks

**No Exceptions:**  
Profiling exposure erodes trust permanently. Prevention is absolute.

---

### Consequence IX.6: **Non-Goal Violations**

**If the system begins to resemble a grading, ranking, diagnosis, prediction, or surveillance tool:**
- Feature must be disabled immediately
- Constitutional review must be triggered
- Feature must be redesigned or removed

**No Exceptions:**  
Non-goals are boundaries, not targets to approach asymptotically.

---

### Consequence IX.7: **Reusability Contract Violations**

**If logic is duplicated across components:**
- Duplication must be flagged in code review
- Extraction and consolidation must be mandatory
- Deployment must be blocked until resolved

**No Exceptions:**  
Duplication is technical debt that becomes structural defect.

---

## SECTION X: ENFORCEMENT MECHANISMS

How are these contracts enforced?

---

### Mechanism X.1: **Static Analysis**

**Enforcement:**  
Code analysis tools must check:
- Interface dependencies (are forbidden calls present?)
- Data flow (does data move backward?)
- Mutability (are immutable structures modified?)
- Label presence (do outputs contain forbidden language?)

**Outcome:**  
Violations block deployment.

---

### Mechanism X.2: **Runtime Enforcement**

**Enforcement:**  
Session Guardian and service boundaries must:
- Validate all inputs against contracts
- Reject forbidden outputs
- Log all access attempts
- Block unauthorized data flows

**Outcome:**  
Violations trigger errors and audit flags.

---

### Mechanism X.3: **Audit Trail Review**

**Enforcement:**  
Periodic reviews must:
- Verify no backdoor dependencies exist
- Confirm no profiling leakage occurred
- Validate decay schedules are running
- Check for label appearance in outputs

**Outcome:**  
Violations trigger corrective action and architectural review.

---

### Mechanism X.4: **Constitutional Compliance Testing**

**Enforcement:**  
Before any release, run tests that:
- Attempt forbidden calls (must fail)
- Try to mutate immutable data (must be blocked)
- Request profiling data from student interfaces (must be denied)
- Inject labels into outputs (must be filtered)

**Outcome:**  
Passing all tests is a deployment gate.

---

### Mechanism X.5: **Code Review Checklist**

**Enforcement:**  
All pull requests must be reviewed against:
- Input contract compliance
- Output contract compliance
- Immutability preservation
- Dependency directionality
- Exposure boundaries
- Non-goal alignment
- Reusability principles

**Outcome:**  
Contract violations require revision before merge.

---

## CONCLUSION

These structural contracts are **non-negotiable invariants**.

**Key Enforcements:**

✓ **Inputs are constrained** - Components cannot receive forbidden data  
✓ **Outputs are constrained** - Components cannot produce forbidden data  
✓ **Immutability is enforced** - Data cannot be mutated inappropriately  
✓ **Dependencies are directional** - No backward or circular calls  
✓ **Interpretation and judgment are separated** - Description vs evaluation  
✓ **Exposure is controlled** - Students never see profiling  
✓ **Non-goals are prohibited** - System cannot become what it must not be  
✓ **Reusability is mandated** - Logic exists in one place only  

**Enforcement Philosophy:**  
Violations are structural defects, not refactor opportunities.

**Final Principle:**  
If a contract can be violated accidentally, the architecture has failed.

These contracts make violations **structurally difficult**, **detectable immediately**, and **undeployable**.

---

**End of Structural Contracts Document**

---

## APPENDIX: CONTRACT REVIEW CHECKLIST

Before implementing any component, verify:

- [ ] Does this component's input comply with Input Contracts?
- [ ] Does this component's output comply with Output Contracts?
- [ ] Are all produced artifacts appropriately immutable/mutable?
- [ ] Are all dependencies one-way and allowed?
- [ ] Is interpretation separate from judgment?
- [ ] Are exposure boundaries respected?
- [ ] Does this avoid all non-goals?
- [ ] Is logic singular and reusable?
- [ ] Are controllers free of business logic?
- [ ] Can this component work across modes without modification?

If any answer is "no," the component violates structural contracts and must be redesigned.

---

**Document Control:**  
This document defines rejection criteria for all implementations.

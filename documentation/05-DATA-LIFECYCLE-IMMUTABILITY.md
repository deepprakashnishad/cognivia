# DATA LIFECYCLE & IMMUTABILITY

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** FROZEN FOR MVP  
**Parent Documents:** 00-SYSTEM-CONSTITUTION.md, 01-ARCHITECTURAL-BOUNDARIES.md, 02-STRUCTURAL-CONTRACTS.md, 03-GUARD-LOGIC-CONSTITUTION.md, 04-COGNITIVE-SIGNAL-FRAMEWORK.md

---

## PREAMBLE

This document defines how data is **born, transformed, stored, and protected** across the system.

**Core Truth:**  
Raw human input is immutable. Interpretation is layered, never overwritten.

**Purpose:**  
Ensure auditability, explainability, reproducibility, and historical integrity.

**Guarantee:**  
Thinking signals remain trustworthy forever.

**Immutability:**  
This framework is **frozen for MVP**. Changes require explicit versioning and constitutional review.

---

## SECTION I: PURPOSE OF DATA LIFECYCLE

### What This Phase Ensures

This framework guarantees:

1. **Auditability**  
   Every decision can be traced back to its source data.

2. **Explainability**  
   Every interpretation can explain what it was based on.

3. **Reproducibility**  
   Given the same raw data, the same interpretation can be regenerated.

4. **Historical Integrity**  
   Past interactions remain unchanged, allowing accurate retrospection.

### Why This Matters

**Without lifecycle discipline:**
- Data is modified retroactively, destroying trust
- Interpretations cannot be verified or explained
- AI model changes invalidate all historical analysis
- Users can dispute system behavior with no evidence

**With lifecycle discipline:**
- Every action is traceable to immutable source
- Interpretations are versioned and regenerable
- Model evolution preserves historical context
- Trust is built through transparency

---

## SECTION II: CORE PRINCIPLE (NON-NEGOTIABLE)

### Principle Statement

**Raw human input is immutable.**  
**Interpretation is layered, never overwritten.**

Once user behavior is captured, it is **never modified**, only **referenced**.

### What This Means

**Immutable:**
- Raw submissions cannot be edited
- Typos are preserved
- Ambiguities remain
- Context is frozen at capture time

**Layered:**
- Interpretations are added as new layers
- Old interpretations remain accessible
- New interpretations reference the same raw data
- No interpretation overwrites another

**Referenced:**
- All derived data points back to raw source
- Evidence is quoted, not paraphrased into permanence
- Traceability is guaranteed

### Violation Consequences

**If raw data is modified:**
- All downstream interpretations become suspect
- Audit trail is broken
- System integrity is compromised
- Constitutional violation is triggered

---

## SECTION III: DATA LAYERS (STRICT SEPARATION)

The system operates with **five distinct data layers**.

**Critical Rule:**  
Data flows in **one direction only**: downward through layers.

### Layer Flow Diagram (Conceptual)

```
User Action
   ↓
[1] RAW SNAPSHOT (immutable)
   ↓
[2] DESCRIPTIVE INTERPRETATION
   ↓
[3] EVALUATIVE INTERPRETATION (optional)
   ↓
[4] AGGREGATED PROFILE
   ↓
[5] PRESENTATION VIEW
```

**No Upward Flow:**  
Lower layers never modify upper layers.

**No Cross-Layer Contamination:**  
Layer 3 does not influence Layer 2. Layer 4 does not rewrite Layer 1.

---

## SECTION IV: LAYER DEFINITIONS

### Layer 1: **RAW SNAPSHOT (Immutable)**

**What It Contains:**

- **Problem Statement** - Exactly as shown to the user
- **User Submission** - Verbatim, including typos, formatting, everything
- **Clarification Interactions** - All questions asked and answers given
- **Timestamps** - When each action occurred
- **Mode** - Practice, Learning, Exam, Certification, Challenge, Manual
- **Scenario Metadata** - Scenario ID, complexity level, ambiguity level
- **Session Context** - Session ID, maturity level at time of interaction

**Immutability Rules:**

❌ **Never Updated**  
Once written, raw snapshot is frozen forever.

❌ **Never Reinterpreted in Place**  
If interpretation changes, new layer is created. Raw layer remains untouched.

❌ **Never Deleted**  
Soft-archive only. Deletion is mark-as-archived, not physical removal.

✅ **Can Be Replayed**  
System can regenerate all downstream interpretations from raw snapshot.

**Why This Matters:**  
This is your **ground truth**. If this is corrupted, everything downstream is suspect.

**Storage Characteristics:**
- Write-once, read-many
- Append-only (revisions create new snapshots)
- Timestamped immutably
- Cryptographically hashable (for integrity verification)

---

### Layer 2: **DESCRIPTIVE INTERPRETATION**

**What It Contains:**

- **Cognitive Signals** (from Phase E / Cognitive Signal Framework)
- **Evidence Mapping** - Quotes and references from raw snapshot
- **Maturity-Relative Notes** - Contextualization based on user maturity
- **Reasoning Graph** - Step-by-step breakdown of user's logic
- **Interpretation Metadata** - Version, timestamp, model used

**Purpose:**  
Describe what the user did, not evaluate whether it was good.

**Thinking Profile Generation Lives Here.**

**Rules:**

✅ **Derived from RAW SNAPSHOT Only**  
No contamination from evaluation or aggregation layers.

❌ **No Scoring**  
Signals are levels (low, medium, high), not scores (60%, 85%).

❌ **No Judgment**  
Language is descriptive ("user proceeded without clarification"), not evaluative ("user failed to clarify").

✅ **Versioned Outputs**  
Each interpretation includes version metadata.

✅ **Can Be Regenerated**  
If signal definitions change, new interpretations can be created from raw snapshots without touching original data.

**Why This Matters:**  
Descriptive interpretation must remain pure. Mixing evaluation here pollutes thinking profiles.

**Storage Characteristics:**
- References raw snapshot by ID
- Immutable once created
- Versioned for model/framework changes
- Contains evidence, not just conclusions

---

### Layer 3: **EVALUATIVE INTERPRETATION (Optional)**

**What It Contains:**

- **Correctness Signals** - Is the reasoning valid? Is the answer correct?
- **Skill-Level Indicators** - Does this demonstrate understanding of concept X?
- **Weighted Scores** (if applicable) - Numeric assessments (used sparingly)
- **Rubric References** - Which evaluation criteria were applied

**Purpose:**  
Judge whether the response meets correctness or skill standards.

**Response Evaluation Lives Here.**

**Rules:**

✅ **Separate Service**  
Evaluative interpretation is produced by Validity Checker and related evaluation services.

❌ **Does Not Alter Thinking Profile**  
Evaluation results do not feed back into cognitive signal extraction.

✅ **Can Be Disabled Entirely**  
In Practice mode, evaluation may be minimal or absent.

✅ **Guarded by Mode Rules**  
Exam vs Practice modes have different evaluation behaviors (from Guard Logic Constitution).

**Why This Matters:**  
Evaluation must be isolated from profiling. Mixing them creates bias in behavioral analysis.

**Storage Characteristics:**
- References raw snapshot by ID
- References descriptive interpretation (for reasoning context)
- Immutable once created
- Mode-tagged (evaluation criteria differ by mode)

---

### Layer 4: **AGGREGATED PROFILE**

**What It Contains:**

- **Long-Term Thinking Tendencies** - Patterns across multiple interactions
- **Weighted Historical Signals** - Signals aggregated with decay and recency weighting
- **Stability Indicators** - Is this pattern consistent or fluctuating?
- **Confidence Metrics** - How much data supports this pattern?

**Purpose:**  
Build a rolling profile of user thinking behavior over time.

**Thinking Profiler Output Lives Here.**

**Rules:**

✅ **Updates Only Through Guarded Aggregation**  
Aggregation follows strict rules (decay, weighting, minimum evidence thresholds).

❌ **Never Stores Raw Text**  
Profiles contain patterns, not user submissions.

✅ **Uses Decay and Confidence Weighting**  
Older patterns fade. More recent patterns weigh more heavily.

✅ **Can Explain Why It Changed**  
If a profile updates, the system can trace which new signals caused the change.

**Why This Matters:**  
Profiles must not ossify. Users must be allowed to grow and change.

**Storage Characteristics:**
- References multiple descriptive interpretations
- Mutable (updates over time via aggregation)
- Versioned (each update is timestamped)
- Decay-scheduled (old patterns fade)

---

### Layer 5: **PRESENTATION VIEW**

**What It Contains:**

- **Feedback** - Hints, error localization, guidance (from Guidance Composer)
- **Summaries** - Progress narratives, exploration breadth (from Progress Narrator)
- **Insights** (filtered) - What the user can see about their journey
- **Progress Indicators** - Non-numeric growth signals

**Purpose:**  
Present information to users or stakeholders in mode-appropriate ways.

**User-Facing and Stakeholder-Facing Output Lives Here.**

**Rules:**

✅ **Read-Only**  
Presentation views are derived, not authoritative.

✅ **Derived from Aggregated Profile**  
Presentation pulls from Layer 4, but filters and shapes for audience.

❌ **Never Reveals Internal Signals Directly** (unless explicitly allowed in mode)  
Cognitive signals remain hidden from students.

✅ **Mode-Sensitive**  
Student view vs enterprise view differ in what's exposed.

**Why This Matters:**  
What users see must be carefully controlled to avoid leaking profiling or creating self-consciousness.

**Storage Characteristics:**
- Ephemeral or session-persistent (not long-term storage)
- Regenerable from upstream layers
- Audience-tagged (student, educator, administrator)

---

## SECTION V: ONE-WAY FLOW ENFORCEMENT

### Flow Rule 1: **No Upward Modification**

**Rule:**  
Lower layers never modify upper layers.

**Examples:**

❌ **Forbidden:**
- Layer 4 (Aggregated Profile) updating Layer 1 (Raw Snapshot)
- Layer 3 (Evaluation) changing Layer 2 (Descriptive Interpretation)
- Layer 5 (Presentation) altering Layer 4 (Profile)

✅ **Allowed:**
- Layer 2 reading Layer 1
- Layer 3 reading Layer 1 and Layer 2
- Layer 4 reading Layer 2
- Layer 5 reading Layer 4

**Enforcement:**  
Upper layers have no write interfaces to lower layers.

---

### Flow Rule 2: **No Cross-Layer Contamination**

**Rule:**  
Layers at the same level do not influence each other.

**Examples:**

❌ **Forbidden:**
- Evaluative Interpretation (Layer 3) influencing Descriptive Interpretation (Layer 2)
- Evaluation results feeding back into signal extraction

✅ **Allowed:**
- Both Layer 2 and Layer 3 reading from Layer 1 independently
- Layer 4 aggregating from Layer 2 only (not Layer 3)

**Enforcement:**  
Services producing Layer 2 and Layer 3 outputs are architecturally isolated.

---

### Flow Rule 3: **References, Not Copies**

**Rule:**  
Downstream layers reference upstream layers by ID, not by copying content.

**Why:**  
Copying creates divergence risk. References ensure single source of truth.

**Examples:**

✅ **Allowed:**
- Layer 2 stores: `"sourceSnapshotId": "snap-12345"`
- Layer 3 stores: `"sourceSnapshotId": "snap-12345", "descriptiveInterpretationId": "desc-67890"`

❌ **Forbidden:**
- Layer 2 stores: Full copy of raw text
- Layer 3 stores: Paraphrased version of user response

**Enforcement:**  
Storage schemas enforce reference IDs, not text duplication.

---

## SECTION VI: IMMUTABILITY RULES (HARD)

These rules are **non-negotiable**.

---

### Immutability Rule 1: **Raw Submissions Are Not Editable**

**Status:** ❌ **Forbidden**

**Rule:**  
Once a raw snapshot is written, it cannot be edited for any reason.

**No Exceptions:**
- Not for typo correction
- Not for clarity improvement
- Not for "helpful" normalization
- Not for retrospective fixes

**If Correction Is Required:**  
User submits a new response, which creates a new raw snapshot.

---

### Immutability Rule 2: **Signals Are Not Overwritten**

**Status:** ❌ **Forbidden**

**Rule:**  
Once cognitive signals are extracted from a raw snapshot, they cannot be overwritten in place.

**If Signal Definitions Change:**  
New interpretation layer is created with new version. Old interpretation remains.

**Comparison Example:**
```
Interpretation v1.0: "Ambiguity Handling: Low"
Interpretation v1.1: "Ambiguity Handling: Medium" (under revised framework)

Both remain in storage. Reports can compare.
```

---

### Immutability Rule 3: **Profiles Are Not Updated Without Reference**

**Status:** ❌ **Forbidden**

**Rule:**  
Aggregated profiles update via explicit aggregation logic that references which new signals caused the change.

**Required:**
- Timestamp of update
- List of new signal IDs that influenced update
- Previous profile state preserved for audit

**Forbidden:**
- Silent profile changes
- Unexplained shifts in patterns
- Profile updates without traceability

---

### Immutability Rule 4: **Retroactive Correction Is Forbidden**

**Status:** ❌ **Forbidden**

**Rule:**  
Past interpretations cannot be retroactively "fixed" to match new understanding.

**Why:**  
Retroactive correction destroys historical integrity.

**If Past Interpretation Was Wrong:**  
Mark as deprecated, generate new interpretation, preserve old one for audit.

**Example:**
```
Interpretation v1.0 (2026-01-15): [Original analysis]
Status: Deprecated (model error identified 2026-02-01)

Interpretation v1.1 (2026-02-01): [Corrected analysis]
Source: Same raw snapshot, revised framework
```

---

### Immutability Rule 5: **Versionless Interpretation Is Forbidden**

**Status:** ❌ **Forbidden**

**Rule:**  
Every interpretation must include version metadata.

**Required Fields:**
- `interpretationVersion` (e.g., "1.0", "1.1")
- `frameworkVersion` (e.g., "cognitive_thinking/1.0")
- `modelVersion` (e.g., "gpt-4-2026-01")
- `createdAt` (timestamp)

**Why:**  
Without versions, interpretations cannot be compared or regenerated accurately.

---

## SECTION VII: TIME & VERSIONING GUARANTEES

### Versioning Requirement 1: **Every Derived Artifact Must Include Metadata**

**Required Metadata:**

1. **sourceSnapshotId**  
   Reference to the immutable raw snapshot this was derived from.

2. **interpretationVersion**  
   Version of the interpretation logic used.

3. **createdAt**  
   Timestamp when this interpretation was created.

4. **engineVersion**  
   Version of the AI model or rule engine used.

**Example (Conceptual):**
```json
{
  "interpretationId": "interp-abc123",
  "sourceSnapshotId": "snap-xyz789",
  "interpretationVersion": "1.0",
  "frameworkVersion": "cognitive_thinking/1.0",
  "engineVersion": "reasoning-engine-v2.3",
  "createdAt": "2026-01-26T14:30:00Z",
  "signals": [ /* ... */ ]
}
```

---

### Versioning Requirement 2: **Replayability Must Be Guaranteed**

**Rule:**  
Given the same raw snapshot and the same interpretation version, the system must produce identical results.

**Why:**  
If interpretations are non-deterministic, audits become impossible.

**Enforcement:**
- Interpretation logic must be deterministic or seeded
- AI model outputs must be temperature=0 or reproducible
- Random elements must be logged with seeds

---

### Versioning Requirement 3: **Audits Must Be Traceable**

**Rule:**  
Every interpretation must support the question: "Why did the system say this?"

**Audit Path:**
```
User Action → Raw Snapshot (immutable)
           → Descriptive Interpretation (versioned)
           → Evidence (quoted from raw)
           → Signal Extraction Logic (documented)
           → Result
```

**Required for Trust:**  
Users and stakeholders must be able to challenge interpretations and trace them to source.

---

## SECTION VIII: FAILURE & RECOVERY STRATEGY

### Scenario 1: **AI Model Changes**

**What Happens:**  
New AI model is deployed with improved reasoning analysis.

**Response:**

1. Old interpretations remain unchanged
2. New interpretations are created with new `engineVersion`
3. System can compare old vs new interpretations
4. Reports can show "Re-analyzed under new model"

**Forbidden:**  
Overwriting old interpretations with new model outputs.

---

### Scenario 2: **Signal Definitions Evolve**

**What Happens:**  
Cognitive Signal Framework is updated (e.g., v1.0 → v1.1).

**Response:**

1. Old signals remain under `frameworkVersion: "1.0"`
2. New signals are extracted under `frameworkVersion: "1.1"`
3. Aggregated profiles can weight newer signals more heavily
4. Historical comparisons note framework version differences

**Forbidden:**  
Retroactively re-extracting signals and overwriting old ones.

---

### Scenario 3: **Maturity Baselines Shift**

**What Happens:**  
System understanding of "beginner" vs "intermediate" evolves.

**Response:**

1. User maturity at time of interaction is preserved in raw snapshot
2. Interpretations are contextualized to maturity at that time
3. New interpretations use updated baselines but note this in metadata
4. Comparisons acknowledge baseline evolution

**Forbidden:**  
Retroactively reclassifying user maturity for old interactions.

---

### Scenario 4: **Interpretation Error Discovered**

**What Happens:**  
System interpretation is found to be incorrect (e.g., signal extraction bug).

**Response:**

1. Mark old interpretation as deprecated
2. Generate new interpretation with corrected logic
3. Preserve old interpretation for audit
4. Explain what was wrong and how it was fixed

**Forbidden:**  
Silently replacing old interpretation without explanation.

---

### Recovery Principle

**Core Truth:**  
Regenerate interpretations; never mutate historical raw data.

**Why:**  
If raw data is untouched, the system can always recover from interpretation errors.

---

## SECTION IX: EXPLICIT NON-GOALS

This phase explicitly does **not** handle:

### Non-Goal 1: UI Logic

**What This Means:**  
Data lifecycle does not define how data is displayed to users.

**Why:**  
Display is Presentation Layer's responsibility. Lifecycle ensures data is available for display.

---

### Non-Goal 2: Permissions

**What This Means:**  
Data lifecycle does not define who can access what.

**Why:**  
Access control is Session Guardian's responsibility. Lifecycle ensures data integrity regardless of who accesses it.

---

### Non-Goal 3: Analytics Dashboards

**What This Means:**  
Data lifecycle does not define reporting or visualization.

**Why:**  
Analytics consume lifecycle-protected data, but are separate concerns.

---

### Non-Goal 4: Optimization

**What This Means:**  
Data lifecycle does not prioritize performance or storage efficiency.

**Why:**  
Integrity > efficiency. If optimization conflicts with immutability, integrity wins.

---

### Non-Goal 5: Performance Tuning

**What This Means:**  
Data lifecycle does not dictate caching, indexing, or query optimization.

**Why:**  
Those are implementation details. Lifecycle defines what data exists and how it changes, not how it's accessed.

---

### Sole Responsibility

**Data Lifecycle's Only Job:**  
Ensure data truthfulness, traceability, and reproducibility.

---

## SECTION X: STORAGE SCHEMA PRINCIPLES (ABSTRACT)

These principles guide implementation without specifying technology.

---

### Schema Principle 1: **Raw Snapshots Are Append-Only**

**Rule:**  
Raw snapshot storage must prevent updates and deletions.

**Implementation Requirements:**
- Write-once storage mechanism
- Soft-delete only (mark as archived, never remove)
- Immutable timestamps

---

### Schema Principle 2: **Interpretations Reference Sources**

**Rule:**  
All interpretations must store source snapshot IDs, not copies of content.

**Implementation Requirements:**
- Foreign key or reference ID to raw snapshot
- No text duplication in interpretation storage
- Evidence stored as quotes with character offsets (for traceability)

---

### Schema Principle 3: **Versions Are Explicit**

**Rule:**  
Every interpretation must store version metadata.

**Implementation Requirements:**
- Version fields are required, not optional
- Schema enforces presence of version data
- Queries can filter by version

---

### Schema Principle 4: **Profiles Are Temporal**

**Rule:**  
Aggregated profiles must track when and why they changed.

**Implementation Requirements:**
- Profile history is preserved
- Each update includes timestamp and trigger event
- Diffs can be computed (what changed and why)

---

### Schema Principle 5: **Presentation Views Are Ephemeral**

**Rule:**  
Presentation views are not stored long-term; they are regenerated from upstream layers.

**Implementation Requirements:**
- Session-scoped storage only
- Views are reconstructed on demand
- No authoritative presentation storage

---

## SECTION XI: DATA RETENTION & ARCHIVAL

### Retention Rule 1: **Raw Snapshots Are Retained Indefinitely**

**Rule:**  
Raw snapshots are never deleted, only archived.

**Archive Policy:**
- Snapshots older than X years may be moved to cold storage
- Archived snapshots remain accessible for audit
- Re-access may be slower but must be possible

---

### Retention Rule 2: **Interpretations Follow Snapshot Retention**

**Rule:**  
If a raw snapshot is retained, all interpretations derived from it must also be retained.

**Why:**  
Orphaned interpretations lose traceability.

---

### Retention Rule 3: **Aggregated Profiles Have Decay**

**Rule:**  
Profiles fade over time as signals decay, but profile history is preserved.

**Decay Mechanics:**
- Older signals contribute less weight
- Signals below threshold drop out of active profile
- Historical profile states remain accessible for retrospection

---

### Retention Rule 4: **Presentation Views Are Not Retained**

**Rule:**  
User-facing feedback and narratives are ephemeral.

**Why:**  
They can be regenerated from upstream layers. Storing them is redundant.

**Exception:**  
If user explicitly saves feedback (e.g., "bookmark this hint"), it may be preserved as user-owned data, not system data.

---

## SECTION XII: AUDIT & COMPLIANCE SUPPORT

### Audit Requirement 1: **Every Interpretation Must Be Explainable**

**Question System Must Answer:**  
"Why did the system extract this signal?"

**Answer Must Include:**
- Raw snapshot reference
- Evidence quotes
- Extraction logic version
- Framework version

---

### Audit Requirement 2: **Every Profile Update Must Be Traceable**

**Question System Must Answer:**  
"Why did the user's profile change?"

**Answer Must Include:**
- Which new signals were added
- How aggregation logic weighted them
- Previous profile state
- Timestamp of change

---

### Audit Requirement 3: **Interpretation Regeneration Must Be Possible**

**Question System Must Answer:**  
"Can you re-run the interpretation with the same inputs?"

**Answer Must Include:**
- Access to original raw snapshot
- Access to interpretation logic version
- Ability to compare old and new results

---

### Audit Requirement 4: **Data Must Be Anonymizable**

**Question System Must Answer:**  
"Can you strip user identity while preserving analytical value?"

**Answer Must Include:**
- Raw snapshots can be anonymized (user ID removed)
- Interpretations remain valid after anonymization
- Aggregations can be performed on anonymous data

---

## SECTION XIII: INTEGRATION WITH OTHER CONSTITUTIONAL LAYERS

### Integration 1: **Supports Constitutional Principles**

**From 00-SYSTEM-CONSTITUTION.md:**
- "Partial correctness is sacred" → Raw snapshots preserve exact user input
- "Error awareness, not punishment" → Interpretations are descriptive, not punitive
- "No labels" → Aggregated profiles avoid categorical labels

---

### Integration 2: **Enforces Architectural Boundaries**

**From 01-ARCHITECTURAL-BOUNDARIES.md:**
- Services operate on specific layers
- One-way flow is architecturally enforced
- Session Guardian enforces lifecycle rules

---

### Integration 3: **Implements Structural Contracts**

**From 02-STRUCTURAL-CONTRACTS.md:**
- Immutability contracts are storage-layer enforced
- Input contracts reference Layer 1 (Raw Snapshots)
- Output contracts map to specific layers

---

### Integration 4: **Enables Guard Logic**

**From 03-GUARD-LOGIC-CONSTITUTION.md:**
- Raw snapshots preserve mode context for guard decisions
- Interpretations respect guard-enforced boundaries
- Profiles cannot leak into real-time guidance (Layer 4 → Layer 5 filtering)

---

### Integration 5: **Preserves Cognitive Signals**

**From 04-COGNITIVE-SIGNAL-FRAMEWORK.md:**
- Signals are stored in Layer 2 (Descriptive Interpretation)
- Signal versioning aligns with framework versioning
- Evidence is preserved via raw snapshot references

---

## SECTION XIV: FAILURE MODES & PREVENTION

### Failure Mode 1: **Raw Snapshot Is Modified**

**Symptom:**  
Audit trail shows timestamp mismatch or content hash change.

**Impact:**  
All downstream interpretations become suspect. Trust is destroyed.

**Prevention:**
- Immutable storage at infrastructure level
- Cryptographic hashing to detect tampering
- Write-once enforcement in schema

**Response:**
- Treat as critical integrity violation
- Lock system until breach is investigated
- Restore from backup if necessary

---

### Failure Mode 2: **Interpretation Overwrites Old Version**

**Symptom:**  
Old interpretation disappears, replaced by new one without version increment.

**Impact:**  
Historical comparisons become impossible. Audit trail is broken.

**Prevention:**
- Versioning enforced at schema level
- Updates create new records, not mutations
- Queries default to latest version but preserve all

**Response:**
- Restore old version from backup
- Flag interpretation service for violation review

---

### Failure Mode 3: **Profile Update Without Traceability**

**Symptom:**  
Profile changes but no record of what caused the change.

**Impact:**  
Users cannot understand why system behavior shifted.

**Prevention:**
- Profile updates logged with trigger events
- Aggregation logic documents which signals influenced change
- History is append-only

**Response:**
- Investigate aggregation logic for missing logging
- Add retroactive change explanation if possible

---

### Failure Mode 4: **Presentation View Stored as Authoritative**

**Symptom:**  
System stores user-facing feedback as permanent record.

**Impact:**  
Presentation views diverge from upstream data. Inconsistencies arise.

**Prevention:**
- Presentation layer is ephemeral by design
- Views are regenerated on demand
- No long-term storage of derived views

**Response:**
- Delete stored views
- Regenerate from upstream layers

---

## SECTION XV: FINAL LOCK DECLARATION

```json
{
  "phase": "F",
  "name": "Data Lifecycle & Immutability",
  "status": "frozen_for_mvp",
  "core_principle": "Raw data is immutable. Interpretation is layered.",
  "version": "1.0",
  "last_updated": "2026-01-26"
}
```

**From this point forward:**

- Raw snapshots are **immutable forever**
- Interpretations are **layered, not overwritten**
- Profiles are **transparent, not opaque**
- Audits are **possible, not blocked**

**Any violation of these principles is a constitutional breach.**

---

**End of Data Lifecycle & Immutability Framework**

---

## APPENDIX A: DATA LAYER CHECKLIST

Before storing any data, verify which layer it belongs to:

- [ ] Is this raw user input? → Layer 1 (Raw Snapshot)
- [ ] Is this a description of behavior? → Layer 2 (Descriptive Interpretation)
- [ ] Is this an evaluation of correctness? → Layer 3 (Evaluative Interpretation)
- [ ] Is this an aggregated pattern? → Layer 4 (Aggregated Profile)
- [ ] Is this user-facing output? → Layer 5 (Presentation View)

**If uncertain, default to Layer 1 or Layer 2.**  
Never store in Layer 5 as authoritative data.

---

## APPENDIX B: IMMUTABILITY CHECKLIST

Before modifying any data, verify:

- [ ] Is this a raw snapshot? → **Modification forbidden**
- [ ] Is this a versioned interpretation? → **Create new version, don't overwrite**
- [ ] Is this an aggregated profile? → **Append change with traceability**
- [ ] Is this a presentation view? → **Regenerate, don't store**

**If any answer triggers "forbidden," do not proceed.**

---

## APPENDIX C: VERSION METADATA TEMPLATE

Every interpretation must include:

```json
{
  "interpretationId": "<unique-id>",
  "sourceSnapshotId": "<reference-to-raw>",
  "layerType": "descriptive|evaluative",
  "interpretationVersion": "1.0",
  "frameworkVersion": "cognitive_thinking/1.0",
  "engineVersion": "model-identifier",
  "createdAt": "ISO-8601 timestamp",
  "createdBy": "service-identifier",
  "evidence": [ /* quotes and references */ ],
  "signals": [ /* extracted signals */ ]
}
```

**All fields are mandatory.**

---

## APPENDIX D: AUDIT QUERY EXAMPLES (CONCEPTUAL)

**Question:** "Why did the system say the user has Low Ambiguity Handling?"

**Query Path:**
1. Find interpretation for session X
2. Retrieve `signals.AmbiguityHandling`
3. Read `evidence` field
4. Trace to `sourceSnapshotId`
5. Display raw user text with evidence highlighted

---

**Question:** "How has the user's profile changed over time?"

**Query Path:**
1. Retrieve profile history for user Y
2. Compare profile states at T1, T2, T3
3. Identify which signals changed
4. Trace signal changes to new interpretations
5. Display timeline with explanations

---

**Question:** "Can you regenerate this interpretation with the new model?"

**Query Path:**
1. Retrieve original `sourceSnapshotId`
2. Load raw snapshot (immutable)
3. Apply new interpretation logic (with new `engineVersion`)
4. Compare new result to old interpretation
5. Document differences

---

**Document Control:**  
This document is frozen for MVP and may only be amended through explicit versioning and constitutional review.

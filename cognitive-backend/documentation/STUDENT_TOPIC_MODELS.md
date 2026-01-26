# Student and Topic Models Documentation

**Date:** January 26, 2026  
**Status:** Active  
**Location:** `api/models/`

---

## Overview

Two new models created for the cognitive learning platform:
1. **Student** - Educational and demographic profile
2. **Topic** - Broad problem categories (not syllabus units)

---

## 1. Student Model

**File:** `api/models/Student.js`  
**Collection:** `students`

### Purpose
- Store student demographic and educational information
- Support class management and student grouping
- Enable personalized learning paths
- Provide context for reporting (without exposing internal cognitive profiles)

### Constitutional Separation
✅ **Links to AppUser** (authentication) via `userId`  
✅ **NO cognitive profiling data** here (separate profiling models)  
✅ **NO assessment data** here (separate assessment models)  
✅ **Contains educational/demographic data ONLY**

### Core Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | String (UUID) | ✅ | Unique identifier |
| `userId` | String (FK) | ✅ | Reference to AppUser (one-to-one) |
| `fullName` | String | ✅ | Student's full name |
| `dateOfBirth` | Date | ❌ | For age-appropriate content |
| `gender` | Enum | ❌ | male, female, other, prefer-not-to-say |
| `grade` | Number | ✅ | Current grade level (1-12) |
| `school` | String | ❌ | School/Institution name |
| `board` | String | ❌ | Educational board (CBSE, ICSE, IB, etc.) |
| `academicYear` | String | ❌ | Format: "2024-2025" |
| `favoriteSubject` | String | ❌ | Self-reported favorite subject |
| `learningPreferences` | JSON Array | ✅ | visual, auditory, kinesthetic, etc. |
| `preferredLanguage` | Enum | ✅ | en, hi, ta, te, bn, mr, gu, kn, ml, pa |
| `guardianContact` | JSON | ❌ | { name, email, phone, relation } |
| `emergencyContact` | JSON | ❌ | { name, phone, relation } |
| `enrollmentDate` | DateTime | ✅ | When student joined platform |
| `status` | Enum | ✅ | active, inactive, graduated, transferred |
| `accommodations` | JSON Array | ✅ | Special needs (dyslexia, ADHD, etc.) |
| `interests` | JSON Array | ✅ | Hobbies for personalized scenarios |
| `timezone` | String | ✅ | Default: 'Asia/Kolkata' |
| `avatarUrl` | String | ❌ | Profile picture URL |
| `bio` | String | ❌ | Student bio (max 500 chars) |
| `lastActiveAt` | DateTime | ❌ | Last activity timestamp |
| `metadata` | JSON | ✅ | Flexible additional data |

### Lifecycle Hooks
- **beforeCreate:** Auto-generates UUID if not provided
- **beforeUpdate:** Auto-updates `lastActiveAt` timestamp

### Example Usage

```javascript
// Create a student
const student = await Student.create({
  userId: 'appuser-uuid-123',
  fullName: 'John Doe',
  grade: 8,
  school: 'Delhi Public School',
  board: 'CBSE',
  favoriteSubject: 'Mathematics',
  preferredLanguage: 'en',
  learningPreferences: ['visual', 'kinesthetic'],
  interests: ['robotics', 'chess', 'astronomy'],
}).fetch();

// Find student by userId
const student = await Student.findOne({ userId: 'appuser-uuid-123' });

// Update student grade
await Student.updateOne({ id: studentId }).set({ grade: 9 });

// Get active students in a grade
const students = await Student.find({
  grade: 8,
  status: 'active',
});
```

---

## 2. Topic Model

**File:** `api/models/Topic.js`  
**Collection:** `topics`

### Purpose
- Categorize scenarios and questions
- Enable cross-domain assessment (Math, CS, General reasoning)
- Support adaptive scenario selection
- Track student exposure to different problem types

### Important Concepts
❗ **Topics are NOT syllabus units**  
❗ **Topics are NOT grade-specific**  
❗ **Topics are broad categories** (e.g., "Logical Reasoning", "System Design")  
✅ **Same topic can appear across multiple grades** with increasing difficulty

### Core Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | String (UUID) | ✅ | Unique identifier |
| `name` | String | ✅ | Topic name (unique) |
| `slug` | String | ✅ | URL-friendly identifier (auto-generated) |
| `description` | Text | ✅ | Detailed description |
| `domain` | JSON Array | ✅ | ['Math', 'CS', 'General', 'Mixed'] |
| `isActive` | Boolean | ✅ | Is topic currently active? |
| `difficultyRange` | JSON | ✅ | { min: 1, max: 60 } |
| `gradeRange` | JSON | ✅ | { min: 6, max: 12 } |
| `relatedTopics` | JSON Array | ✅ | Array of related topic IDs |
| `prerequisites` | JSON Array | ✅ | Array of prerequisite topic IDs |
| `tags` | JSON Array | ✅ | Tags for searching/filtering |
| `displayOrder` | Number | ✅ | Display priority (lower first) |
| `icon` | String | ❌ | Emoji or icon (e.g., '🧩') |
| `color` | String | ❌ | Hex color code (e.g., '#3B82F6') |
| `scenarioCount` | Number | ✅ | Cached count of scenarios |
| `lastScenarioAddedAt` | DateTime | ❌ | Last scenario addition time |
| `metadata` | JSON | ✅ | Flexible additional data |

### Domain Values
- **Math:** Mathematical reasoning, calculations, geometry, algebra
- **CS:** Computer science, algorithms, data structures, programming logic
- **General:** Logic, reasoning, ethics, decision-making
- **Mixed:** Cross-domain problems requiring multiple skills

### Lifecycle Hooks
- **beforeCreate:** 
  - Auto-generates UUID
  - Auto-generates slug from name
  - Validates domain values
- **beforeUpdate:**
  - Updates slug if name changes
  - Validates domain values

### Custom Methods
- `isApplicableForGrade(grade)` - Check if topic is suitable for grade
- `isApplicableForDifficulty(difficulty)` - Check if topic is suitable for difficulty
- `hasDomain(domainName)` - Check if topic includes specific domain

### Example Usage

```javascript
// Create a topic
const topic = await Topic.create({
  name: 'Logical Reasoning',
  description: 'Problems requiring systematic thinking and logical deduction',
  domain: ['General', 'Math'],
  isActive: true,
  difficultyRange: { min: 1, max: 60 },
  gradeRange: { min: 6, max: 12 },
  tags: ['logic', 'critical-thinking', 'problem-solving'],
  icon: '🧩',
  color: '#3B82F6',
  displayOrder: 1,
}).fetch();

// Find active topics for a domain
const mathTopics = await Topic.find({
  isActive: true,
  domain: { contains: 'Math' },
});

// Check if topic is applicable for grade 8
const topic = await Topic.findOne({ id: topicId });
const applicable = topic.isApplicableForGrade(8);

// Find topics by tags
const topics = await Topic.find({
  tags: { contains: 'logic' },
  isActive: true,
});

// Update scenario count
await Topic.updateOne({ id: topicId }).set({
  scenarioCount: scenarioCount + 1,
  lastScenarioAddedAt: new Date(),
});
```

### Example Topics

```javascript
// Logical Reasoning
{
  name: 'Logical Reasoning',
  domain: ['General', 'Math'],
  description: 'Problems requiring systematic thinking and logical deduction',
  tags: ['logic', 'critical-thinking', 'deduction'],
}

// System Design
{
  name: 'System Design',
  domain: ['CS', 'General'],
  description: 'Design and architecture of complex systems',
  tags: ['design', 'architecture', 'scalability'],
}

// Optimization Problems
{
  name: 'Optimization Problems',
  domain: ['Math', 'CS', 'Mixed'],
  description: 'Finding optimal solutions within constraints',
  tags: ['optimization', 'constraints', 'efficiency'],
}

// Ethical Dilemmas
{
  name: 'Ethical Dilemmas',
  domain: ['General'],
  description: 'Moral reasoning and ethical decision-making',
  tags: ['ethics', 'morality', 'decision-making'],
}

// Pattern Recognition
{
  name: 'Pattern Recognition',
  domain: ['Math', 'General'],
  description: 'Identifying patterns and sequences',
  tags: ['patterns', 'sequences', 'analysis'],
}
```

---

## Model Relationships

```
AppUser (authentication)
   ↓ (one-to-one)
Student (educational profile)
   ↓ (many-to-many via assessments)
Topic (problem categories)
```

### Key Points
1. **AppUser** handles authentication only
2. **Student** handles educational/demographic data
3. **Topic** categorizes problem types
4. **NO direct associations** defined yet (respects constitutional boundaries)
5. **Associations will be defined** in separate junction models (StudentAssessment, etc.)

---

## Database Tables

### students
- Primary Key: `id` (UUID)
- Foreign Key: `user_id` → `app_users.id`
- Unique Constraint: `user_id` (one-to-one with AppUser)

### topics
- Primary Key: `id` (UUID)
- Unique Constraint: `name`, `slug`
- Indexed: `isActive`, `domain`

---

## Migration Considerations

### If Adding to Existing Database
1. Run Sails migration: `sails lift --drop` (development only!)
2. Or use migration scripts to create tables
3. Seed initial topics (logical reasoning, system design, etc.)

### Seeding Topics
```javascript
// In config/bootstrap.js
if (await Topic.count() === 0) {
  await Topic.createEach([
    {
      name: 'Logical Reasoning',
      description: 'Systematic thinking and logical deduction',
      domain: ['General', 'Math'],
      isActive: true,
      icon: '🧩',
      displayOrder: 1,
    },
    {
      name: 'System Design',
      description: 'Design and architecture of complex systems',
      domain: ['CS', 'General'],
      isActive: true,
      icon: '🏗️',
      displayOrder: 2,
    },
    // ... more topics
  ]);
}
```

---

## Constitutional Compliance

### ✅ Separation of Concerns
- **Student model** contains NO cognitive profiling data
- **Student model** contains NO assessment results
- **Topic model** is domain-agnostic (not tied to specific grades)

### ✅ Privacy & Safety
- Guardian contact stored securely
- Accommodations field for accessibility
- No personally identifiable information (PII) beyond necessary

### ✅ Flexibility
- JSON fields for extensibility (metadata, learningPreferences, etc.)
- Topics can span multiple domains
- Grade and difficulty ranges for adaptive selection

---

## Next Steps

1. ✅ Student model created
2. ✅ Topic model created
3. ⏳ Seed initial topics
4. ⏳ Create assessment models (Scenario, Question, Submission)
5. ⏳ Create profiling models (CognitiveProfile, ThinkingSignal)
6. ⏳ Define associations and junction tables
7. ⏳ Create student/topic management controllers

---

**Status:** ✅ READY FOR USE

Both Student and Topic models are production-ready with proper validation, lifecycle hooks, and constitutional compliance.

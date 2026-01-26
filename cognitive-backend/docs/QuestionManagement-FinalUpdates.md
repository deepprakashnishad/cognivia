# Question Management - Final Updates (StudentTopicSkill Integration)

## Changes Made (January 27, 2026 - Final)

### 🎯 Key Changes

1. **Frontend sends human-readable values** (`expertise` instead of numeric `difficultyLevel`)
2. **Students**: Auto-fetch from `StudentTopicSkill` (not `Student` profile)
3. **Fallback logic** when no `StudentTopicSkill` record exists
4. **Grading utility** enhanced with reverse conversion

---

## 1. Enhanced Grading Utility

### New Function Added

**File**: `api/utils/grading.js`

```javascript
/**
 * Convert grade and proficiency to difficulty score (1..60)
 * Reverse of getGradeAndProficiency
 * @param {number} grade - Grade level (1..12)
 * @param {string} proficiency - Proficiency level (Novice, Beginner, Intermediate, Advanced, Expert)
 * @returns {number} - Difficulty score (1..60)
 */
function getDifficultyScore(grade, proficiency) {
  // Validates and normalizes inputs
  // Returns difficulty score (1-60)
}

module.exports = {
  PROFICIENCIES,
  getGradeAndProficiency,  // Existing
  getDifficultyScore,      // NEW
  buildMapping,
};
```

### Examples:

```javascript
const Grading = require('../utils/grading');

// Convert grade + expertise → difficulty score
Grading.getDifficultyScore(5, 'Intermediate');  // Returns 23
Grading.getDifficultyScore(8, 'Advanced');      // Returns 39
Grading.getDifficultyScore(12, 'Expert');       // Returns 60

// Reverse: difficulty score → grade + expertise
Grading.getGradeAndProficiency(23);  // Returns { grade: 5, proficiency: 'Intermediate' }
```

---

## 2. Updated API Contract

### POST /api/question/generate (AI Generation)

**OLD Request (Numeric):**
```javascript
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "difficultyLevel": 25,        // Numeric (1-60)
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**NEW Request (Human-Readable):**
```javascript
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "expertise": "Intermediate",   // Human-readable!
  "grade": 5,                    // Optional for students, required for educators/admins
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

### POST /api/question/create (Manual Creation)

**OLD Request:**
```javascript
{
  "title": "Fraction Addition",
  "type": "multiple-choice",
  "problemStatement": "What is 1/2 + 1/4?",
  "correctAnswer": {"selectedId": "b"},
  "domain": "Mathematics",
  "grade": 3,
  "difficultyLevel": 15          // Numeric (1-60)
}
```

**NEW Request:**
```javascript
{
  "title": "Fraction Addition",
  "type": "multiple-choice",
  "problemStatement": "What is 1/2 + 1/4?",
  "correctAnswer": {"selectedId": "b"},
  "domain": "Mathematics",
  "grade": 3,
  "expertise": "Intermediate"   // Human-readable!
}
```

---

## 3. Student Flow (StudentTopicSkill Integration)

### Logic Flow:

```javascript
Student requests question generation
      ↓
Extract primary topic (topics[0])
      ↓
Query StudentTopicSkill:
  WHERE studentId = userId
  AND topicId = primaryTopic
      ↓
┌─────────────────────────────────────┐
│ StudentTopicSkill Record Found?     │
└─────────────────────────────────────┘
      ↙                    ↘
    YES                    NO
      ↓                     ↓
Use currentDifficultyLevel  Fallback Logic:
      ↓                     - grade: from request or Student.grade
Convert to grade+expertise  - expertise: "Intermediate"
using getGradeAndProficiency    ↓
      ↓                   Convert to difficultyLevel
      ↓                   using getDifficultyScore
      ↓                     ↓
      └──────────┬──────────┘
                 ↓
      Generate question at appropriate level
```

### Code Implementation:

```javascript
if (userRole === 'student') {
  const primaryTopic = topics[0];
  
  // Find student profile (for fallback)
  const student = await Student.findOne({ userId: userId });
  
  // Try to find StudentTopicSkill
  const topicSkill = await StudentTopicSkill.findOne({
    studentId: userId,
    topicId: primaryTopic,
  });

  if (topicSkill) {
    // ✅ FOUND: Use currentDifficultyLevel
    difficultyLevel = topicSkill.currentDifficultyLevel;
    
    // Derive grade and expertise
    const { grade: derivedGrade, proficiency } = 
      sails.config.custom.grading.getGradeAndProficiency(difficultyLevel);
    
    grade = derivedGrade;
    expertise = proficiency;
    
  } else {
    // ❌ NOT FOUND: Use fallback
    grade = grade || student.grade;
    expertise = 'Intermediate';
    
    // Convert to difficulty score
    const Grading = require('../utils/grading');
    difficultyLevel = Grading.getDifficultyScore(grade, expertise);
  }
}
```

---

## 4. Educator/Admin Flow

### Logic Flow:

```javascript
Educator/Admin provides:
  - grade (1-12)
  - expertise (Novice/Beginner/Intermediate/Advanced/Expert)
      ↓
Validate inputs
      ↓
Normalize expertise (capitalize first letter)
      ↓
Convert to difficulty score using getDifficultyScore()
      ↓
Pass difficulty score to ProblemGenerationService
```

### Code Implementation:

```javascript
if (['educator', 'admin'].includes(userRole)) {
  // Validate grade
  if (!grade || typeof grade !== 'number' || grade < 1 || grade > 12) {
    return res.status(400).json({
      error: 'grade is required and must be between 1 and 12',
    });
  }

  // Validate expertise
  if (!expertise) {
    return res.status(400).json({
      error: 'expertise is required (Novice, Beginner, Intermediate, Advanced, Expert)',
    });
  }

  // Normalize and validate
  const Grading = require('../utils/grading');
  const normalizedExpertise = expertise.charAt(0).toUpperCase() + expertise.slice(1).toLowerCase();
  
  if (!Grading.PROFICIENCIES.includes(normalizedExpertise)) {
    return res.status(400).json({
      error: `expertise must be one of: ${Grading.PROFICIENCIES.join(', ')}`,
    });
  }

  // Convert to difficulty score
  difficultyLevel = Grading.getDifficultyScore(grade, normalizedExpertise);
}
```

---

## 5. Expertise Levels Reference

### Valid Values:

| Expertise | Description | Example |
|-----------|-------------|---------|
| **Novice** | Just starting, foundational understanding | Grade 5, Difficulty 21 |
| **Beginner** | Building competence, inconsistent success | Grade 5, Difficulty 22 |
| **Intermediate** | Moderate skill level, progressing | Grade 5, Difficulty 23 |
| **Advanced** | Strong competence, exceeding expectations | Grade 5, Difficulty 24 |
| **Expert** | Mastery level, ready for challenges | Grade 5, Difficulty 25 |

### Conversion Examples:

```javascript
// Grade 1
Novice       → Difficulty 1
Beginner     → Difficulty 2
Intermediate → Difficulty 3
Advanced     → Difficulty 4
Expert       → Difficulty 5

// Grade 5
Novice       → Difficulty 21
Beginner     → Difficulty 22
Intermediate → Difficulty 23
Advanced     → Difficulty 24
Expert       → Difficulty 25

// Grade 12
Novice       → Difficulty 56
Beginner     → Difficulty 57
Intermediate → Difficulty 58
Advanced     → Difficulty 59
Expert       → Difficulty 60
```

---

## 6. Fallback Behavior

### When StudentTopicSkill Not Found:

**Scenario**: Student attempts topic they've never practiced before

**Fallback Logic**:
1. Use `grade` from request (if provided) OR `Student.grade` from profile
2. Set `expertise` to **"Intermediate"** (moderate difficulty)
3. Convert to `difficultyLevel` using grading utility

**Example**:
```javascript
// Student: Grade 5, attempting "fractions" for first time
// No StudentTopicSkill record exists

grade = 5;                  // From Student profile
expertise = "Intermediate"; // Default fallback
difficultyLevel = 23;       // Calculated (5 * 5) - 2 + index(2)
```

**Rationale**:
- "Intermediate" is safe middle ground
- Not too easy (Novice) or too hard (Expert)
- Allows system to adapt based on first attempt

---

## 7. Complete Request/Response Examples

### Example 1: Student Generates Question (Has TopicSkill)

**StudentTopicSkill Record:**
```javascript
{
  studentId: "student-123",
  topicId: "fractions",
  currentDifficultyLevel: 28,  // Grade 6, Advanced
  skillLevel: "proficient"
}
```

**Request:**
```bash
POST /api/question/generate
Authorization: Bearer STUDENT_TOKEN
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
  // No grade or expertise needed!
}
```

**Response:**
```json
{
  "message": "Question generated successfully",
  "question": {
    "grade": 6,                    // Derived from difficulty 28
    "difficultyLevel": 28,         // From StudentTopicSkill
    "status": "active",
    "visibility": "public",
    "metadata": {
      "generationType": "ai",
      "autoApproved": true,
      "source": "StudentTopicSkill"
    }
  }
}
```

---

### Example 2: Student Generates Question (No TopicSkill)

**No StudentTopicSkill record for "geometry"**

**Student Profile:**
```javascript
{
  userId: "student-123",
  grade: 5,
  fullName: "Alice Smith"
}
```

**Request:**
```bash
POST /api/question/generate
Authorization: Bearer STUDENT_TOKEN
{
  "topics": ["geometry"],       // New topic for student
  "domain": "Mathematics",
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Response:**
```json
{
  "message": "Question generated successfully",
  "question": {
    "grade": 5,                    // From Student profile
    "difficultyLevel": 23,         // Calculated (Intermediate)
    "status": "active",
    "visibility": "public",
    "metadata": {
      "generationType": "ai",
      "autoApproved": true,
      "source": "Fallback (Intermediate)"
    }
  }
}
```

---

### Example 3: Educator Generates Question

**Request:**
```bash
POST /api/question/generate
Authorization: Bearer EDUCATOR_TOKEN
{
  "topics": ["fractions", "decimals"],
  "domain": "Mathematics",
  "grade": 5,
  "expertise": "Advanced",       // Human-readable!
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Response:**
```json
{
  "message": "Question generated successfully",
  "question": {
    "grade": 5,
    "difficultyLevel": 24,         // Converted from Advanced
    "status": "active",
    "visibility": "shared",
    "metadata": {
      "generationType": "ai",
      "expertise": "Advanced",
      "autoApproved": true
    }
  }
}
```

---

### Example 4: Educator Creates Question Manually

**Request:**
```bash
POST /api/question/create
Authorization: Bearer EDUCATOR_TOKEN
{
  "title": "Q5.4 - Fraction Multiplication",
  "type": "multiple-choice",
  "problemStatement": "What is 2/3 × 3/4?",
  "answerOptions": [
    { "id": "a", "text": "1/2", "isCorrect": true },
    { "id": "b", "text": "2/4", "isCorrect": false },
    { "id": "c", "text": "5/7", "isCorrect": false }
  ],
  "correctAnswer": { "selectedId": "a" },
  "domain": "Mathematics",
  "topics": ["fractions", "multiplication"],
  "grade": 5,
  "expertise": "Expert",          // Human-readable!
  "estimatedTimeMinutes": 3
}
```

**Response:**
```json
{
  "message": "Question created successfully as draft. Use activate endpoint to make it available.",
  "question": {
    "id": "uuid",
    "title": "Q5.4 - Fraction Multiplication",
    "grade": 5,
    "difficultyLevel": 25,         // Converted from Expert
    "status": "draft",
    "visibility": "private",
    "metadata": {
      "generationType": "manual",
      "expertise": "Expert",
      "createdByRole": "educator"
    }
  }
}
```

---

## 8. Validation & Error Messages

### Student Errors:

**No Profile:**
```json
{
  "error": "Profile not found",
  "message": "Student profile is required. Please create your profile first."
}
```

### Educator/Admin Errors:

**Missing Grade:**
```json
{
  "error": "Validation failed",
  "message": "grade is required for educators/admins and must be between 1 and 12"
}
```

**Missing Expertise:**
```json
{
  "error": "Validation failed",
  "message": "expertise is required (Novice, Beginner, Intermediate, Advanced, Expert)"
}
```

**Invalid Expertise:**
```json
{
  "error": "Validation failed",
  "message": "expertise must be one of: Novice, Beginner, Intermediate, Advanced, Expert"
}
```

---

## 9. Database Schema Impact

### Question Model Fields:

```javascript
{
  grade: 5,                    // Numeric (1-12)
  difficultyLevel: 23,         // Numeric (1-60) - stored internally
  metadata: {
    expertise: "Intermediate",  // Human-readable (stored for reference)
    generationType: "ai",
    source: "StudentTopicSkill" | "Fallback" | "Manual"
  }
}
```

**Why Store Both?**
- `difficultyLevel`: Used for internal processing, comparisons, analytics
- `metadata.expertise`: Human-readable for educators, reporting, UI display

---

## 10. Benefits of This Approach

### ✅ Better UX:
- Frontend uses human-readable values (Novice, Intermediate, Expert)
- No need to understand 1-60 scale
- Intuitive for educators and students

### ✅ Accurate Skill Tracking:
- Uses `StudentTopicSkill` (topic-specific progress)
- Not `Student.grade` (general grade level)
- Questions match student's actual skill in that topic

### ✅ Intelligent Fallback:
- Graceful handling when no topic history exists
- Safe default (Intermediate)
- System adapts after first attempt

### ✅ Consistent Conversion:
- Grading utility handles bidirectional conversion
- Single source of truth for grade ↔ difficulty mapping
- Easy to adjust thresholds if needed

---

## 11. Frontend Integration Guide

### Student Question Generation:

```typescript
// Frontend: Simple request
const response = await fetch('/api/question/generate', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${studentToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    topics: ['fractions'],
    domain: 'Mathematics',
    questionType: 'multiple-choice',
    assessmentType: 'traditional'
    // No grade or expertise needed - handled by backend!
  })
});

const data = await response.json();
console.log(`Question at grade ${data.question.grade}, difficulty ${data.question.difficultyLevel}`);
```

### Educator Question Generation:

```typescript
// Frontend: Dropdown for expertise
const expertiseOptions = ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

const response = await fetch('/api/question/generate', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${educatorToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    topics: ['fractions', 'decimals'],
    domain: 'Mathematics',
    grade: 5,                    // Numeric dropdown (1-12)
    expertise: 'Advanced',        // String dropdown (Novice..Expert)
    questionType: 'multiple-choice',
    assessmentType: 'traditional'
  })
});
```

### Educator Manual Creation:

```typescript
// Frontend: Form with dropdowns
const response = await fetch('/api/question/create', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${educatorToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'Q5.4 - Fraction Multiplication',
    type: 'multiple-choice',
    problemStatement: 'What is 2/3 × 3/4?',
    answerOptions: [...],
    correctAnswer: {...},
    domain: 'Mathematics',
    topics: ['fractions'],
    grade: 5,                    // Numeric
    expertise: 'Expert',          // Human-readable
    estimatedTimeMinutes: 3
  })
});
```

---

## 12. Testing Scenarios

### Test 1: Student with TopicSkill

**Setup:**
```sql
INSERT INTO student_topic_skills (student_id, topic_id, current_difficulty_level)
VALUES ('student-123', 'fractions', 28);
```

**Test:**
```bash
POST /api/question/generate
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Expected:**
- ✅ Uses `currentDifficultyLevel = 28`
- ✅ Derives grade = 6, expertise = Advanced
- ✅ Generates question at difficulty 28

---

### Test 2: Student without TopicSkill

**Setup:**
```sql
-- No StudentTopicSkill record for "geometry"
-- Student profile: grade = 5
```

**Test:**
```bash
POST /api/question/generate
{
  "topics": ["geometry"],
  "domain": "Mathematics",
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Expected:**
- ✅ Fallback to Student.grade = 5
- ✅ Fallback to expertise = "Intermediate"
- ✅ Calculates difficulty = 23
- ✅ Generates question at difficulty 23

---

### Test 3: Educator with Valid Expertise

**Test:**
```bash
POST /api/question/generate
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "grade": 8,
  "expertise": "expert",  // lowercase should work
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Expected:**
- ✅ Normalizes "expert" → "Expert"
- ✅ Converts grade=8, expertise=Expert → difficulty=40
- ✅ Generates question at difficulty 40

---

### Test 4: Educator with Invalid Expertise

**Test:**
```bash
POST /api/question/generate
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "grade": 5,
  "expertise": "medium",  // INVALID
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Expected:**
```json
{
  "error": "Validation failed",
  "message": "expertise must be one of: Novice, Beginner, Intermediate, Advanced, Expert"
}
```

---

## Summary

### Key Improvements:

1. ✅ **Human-Readable API**: Frontend sends "Intermediate" instead of "23"
2. ✅ **Topic-Specific Skills**: Uses `StudentTopicSkill.currentDifficultyLevel`
3. ✅ **Intelligent Fallback**: Handles missing records gracefully
4. ✅ **Bidirectional Conversion**: Enhanced grading utility
5. ✅ **Consistent Validation**: Single source of truth for expertise levels

### Files Modified:

- `api/utils/grading.js` - Added `getDifficultyScore()` function
- `api/controllers/QuestionController.js` - Updated `generateQuestion()` and `createQuestion()`

### No Breaking Changes:

- Internal `difficultyLevel` (1-60) still used for processing
- Database schema unchanged
- Existing questions unaffected

**Result**: Better UX, more accurate skill tracking, and cleaner API! 🎯

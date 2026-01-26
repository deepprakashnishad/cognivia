# Question Management System - Corrections Applied

## Changes Made (January 27, 2026)

### 1. ✅ Removed scenarioArchetypeId from User Awareness

**Before:**
- Users had to provide `scenarioArchetypeId` for thinking-profiling questions
- Exposed internal system architecture to end users

**After:**
- `scenarioArchetypeId` is handled internally by `ProblemGenerationService`
- Students, educators, and admins are completely unaware of scenario archetypes
- Users only need to specify: topics, domain, grade, difficulty, question type, assessment type

**Code Change:**
```javascript
// Users no longer need to provide this
// scenarioArchetypeId: 'AMBIGUOUS_REQUIREMENTS'

// Internal service handles it automatically based on assessmentType
await ProblemGenerationService.generateProblem({
  topics,
  domain,
  difficultyLevel,
  questionType,
  assessmentType, // Service determines scenarioArchetype internally
  createdBy: userId,
  // scenarioArchetypeId handled internally
});
```

---

### 2. ✅ Added Auto-Approve Flag in custom.js

**New Configuration:**
```javascript
// config/custom.js

questionManagement: {
  // Control whether AI-generated questions are auto-approved
  autoApproveAIQuestions: true,  // Set to false to require manual review
  
  // Default visibility for AI-generated questions by role
  aiGenerationDefaults: {
    student: {
      status: 'active',      // Auto-approved
      visibility: 'public'   // Available to everyone
    },
    educator: {
      status: 'active',      // Auto-approved
      visibility: 'shared'   // Available to educators and admins
    },
    admin: {
      status: 'active',      // Auto-approved
      visibility: 'shared'   // Available to educators and admins
    }
  },
  
  // Default for manually created questions
  manualCreationDefaults: {
    status: 'draft',         // Requires activation
    visibility: 'private'    // Creator only until activated
  }
}
```

**Benefits:**
- ✅ Central configuration control
- ✅ Easy to toggle auto-approval on/off
- ✅ Can customize per role (student/educator/admin)
- ✅ No code changes needed to adjust behavior

**Usage:**
```javascript
// Controller reads from config
const config = sails.config.custom.questionManagement;
const autoApprove = config.autoApproveAIQuestions;
const roleDefaults = config.aiGenerationDefaults[userRole];

if (autoApprove) {
  questionData.status = roleDefaults.status;
  questionData.visibility = roleDefaults.visibility;
} else {
  // Manual review required
  questionData.status = 'draft';
  questionData.visibility = 'private';
}
```

---

### 3. ✅ Grade & Difficulty Required for Educators/Admins (Manual Creation)

**Manual Question Creation:**

**Required Fields:**
```javascript
// POST /api/question/create
{
  "title": "Q3.5 - Fraction Addition",
  "type": "multiple-choice",
  "problemStatement": "What is 1/2 + 1/4?",
  "correctAnswer": {"selectedId": "b"},
  "domain": "Mathematics",
  "grade": 3,              // REQUIRED
  "difficultyLevel": 25,   // REQUIRED (1-60)
  // ... other fields
}
```

**Validation:**
```javascript
// Grade validation
if (!questionData.grade || questionData.grade < 1 || questionData.grade > 12) {
  return res.status(400).json({
    error: 'Validation failed',
    message: 'grade is required and must be between 1 and 12',
  });
}

// Difficulty validation
if (!questionData.difficultyLevel || questionData.difficultyLevel < 1 || questionData.difficultyLevel > 60) {
  return res.status(400).json({
    error: 'Validation failed',
    message: 'difficultyLevel is required and must be between 1 and 60',
  });
}
```

---

### 4. ✅ Auto-Pick Grade & Difficulty for Students

**Student AI Generation:**

**Before:**
- Students had to manually specify grade and difficulty
- Risk of mismatch with their actual level

**After:**
- Automatically picked from student profile
- Ensures questions match student's current level

**Implementation:**
```javascript
if (userRole === 'student') {
  // Auto-pick from student profile
  const student = await Student.findOne({ userId: userId });
  
  if (!student) {
    return res.status(400).json({
      error: 'Profile not found',
      message: 'Student profile is required. Please create your profile first.',
    });
  }
  
  // Use student's grade from profile
  grade = student.grade;
  
  // Calculate difficulty from grade if not provided
  // Use middle of the grade range (grade * 5) - 2 for moderate difficulty
  if (!difficultyLevel) {
    difficultyLevel = (grade * 5) - 2; // e.g., grade 5 → difficulty 23
  }
  
  sails.log.info(`Student ${userId}: Auto-picked grade=${grade}, difficulty=${difficultyLevel}`);
}
```

**Difficulty Calculation:**
```javascript
// Grade to Difficulty Mapping
Grade 1  → Difficulty 3  (1-5 range)
Grade 2  → Difficulty 8  (6-10 range)
Grade 3  → Difficulty 13 (11-15 range)
Grade 4  → Difficulty 18 (16-20 range)
Grade 5  → Difficulty 23 (21-25 range)
Grade 6  → Difficulty 28 (26-30 range)
Grade 7  → Difficulty 33 (31-35 range)
Grade 8  → Difficulty 38 (36-40 range)
Grade 9  → Difficulty 43 (41-45 range)
Grade 10 → Difficulty 48 (46-50 range)
Grade 11 → Difficulty 53 (51-55 range)
Grade 12 → Difficulty 58 (56-60 range)

Formula: (grade * 5) - 2
This gives moderate difficulty within each grade's range
```

---

## Summary of Changes

### Configuration (custom.js)

**Added Section:**
```javascript
questionManagement: {
  autoApproveAIQuestions: true,
  aiGenerationDefaults: { ... },
  manualCreationDefaults: { ... }
}
```

### API Behavior Changes

#### POST /api/question/generate (AI Generation)

**Students:**
```javascript
// Before
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "difficultyLevel": 25,        // Required
  "grade": 5,                   // Required
  "questionType": "multiple-choice",
  "assessmentType": "traditional",
  "scenarioArchetypeId": "ABC"  // Required for thinking-profiling
}

// After
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  // grade: auto-picked from profile
  // difficultyLevel: auto-calculated from grade
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
  // scenarioArchetypeId: handled internally
}
```

**Educators/Admins:**
```javascript
// Before
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "difficultyLevel": 25,        // Required
  "questionType": "multiple-choice",
  "assessmentType": "traditional",
  "scenarioArchetypeId": "ABC"  // Required for thinking-profiling
}

// After
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "grade": 5,                   // REQUIRED
  "difficultyLevel": 25,        // REQUIRED
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
  // scenarioArchetypeId: handled internally
}
```

#### POST /api/question/create (Manual Creation)

**Before:**
- `difficultyLevel` required
- `grade` optional

**After:**
- `grade` REQUIRED (1-12)
- `difficultyLevel` REQUIRED (1-60)

---

## Configuration Examples

### Example 1: Enable Auto-Approval (Default)

```javascript
// config/custom.js
questionManagement: {
  autoApproveAIQuestions: true,
  // Questions immediately active and public/shared
}
```

**Result:**
- Student generates → Immediately active + public
- Educator generates → Immediately active + shared
- Database grows organically

---

### Example 2: Disable Auto-Approval (Manual Review)

```javascript
// config/custom.js
questionManagement: {
  autoApproveAIQuestions: false,
  // Questions start as draft, need activation
}
```

**Result:**
- All AI questions → Start as draft + private
- Require manual activation by educator/admin
- Quality control layer for AI-generated content

---

### Example 3: Custom Role Defaults

```javascript
// config/custom.js
questionManagement: {
  autoApproveAIQuestions: true,
  aiGenerationDefaults: {
    student: {
      status: 'active',
      visibility: 'public'  // Share with everyone
    },
    educator: {
      status: 'active',
      visibility: 'private'  // Keep private to educator
    },
    admin: {
      status: 'active',
      visibility: 'public'  // Admin questions go public
    }
  }
}
```

---

## Benefits of Changes

### 1. Simplified User Experience
- ✅ Students don't worry about grade/difficulty (auto-filled)
- ✅ No need to understand internal architecture (scenarioArchetype)
- ✅ Less input = fewer errors

### 2. Flexible Configuration
- ✅ Toggle auto-approval without code changes
- ✅ Adjust per-role defaults easily
- ✅ Production-ready configuration management

### 3. Data Integrity
- ✅ Grade always matches student profile
- ✅ Difficulty calculated consistently
- ✅ Required fields enforced for educators/admins

### 4. Better UX
- ✅ Students: "Generate practice question" → One click
- ✅ Educators: Control over grade/difficulty for curriculum alignment
- ✅ Admins: Full control + easy configuration

---

## Testing Scenarios

### Test 1: Student Generates Question (No Profile)

**Request:**
```bash
POST /api/question/generate
Authorization: Bearer STUDENT_TOKEN
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Expected Response:**
```json
{
  "error": "Profile not found",
  "message": "Student profile is required. Please create your profile first."
}
```

---

### Test 2: Student Generates Question (With Profile)

**Profile:**
```json
{
  "userId": "student-123",
  "grade": 5,
  "fullName": "Alice Smith"
}
```

**Request:**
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
- ✅ Auto-picks grade = 5
- ✅ Auto-calculates difficulty = 23
- ✅ Generates question at grade 5 level
- ✅ Status: active, Visibility: public

---

### Test 3: Educator Generates Question (Missing Grade)

**Request:**
```bash
POST /api/question/generate
Authorization: Bearer EDUCATOR_TOKEN
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "difficultyLevel": 25,
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}
```

**Expected Response:**
```json
{
  "error": "Validation failed",
  "message": "grade is required for educators/admins and must be between 1 and 12"
}
```

---

### Test 4: Educator Creates Manual Question (Missing Grade)

**Request:**
```bash
POST /api/question/create
Authorization: Bearer EDUCATOR_TOKEN
{
  "title": "Fraction Addition",
  "type": "multiple-choice",
  "problemStatement": "What is 1/2 + 1/4?",
  "correctAnswer": {"selectedId": "b"},
  "domain": "Mathematics",
  "difficultyLevel": 25
}
```

**Expected Response:**
```json
{
  "error": "Validation failed",
  "message": "grade is required and must be between 1 and 12"
}
```

---

### Test 5: Auto-Approval Disabled

**Config:**
```javascript
autoApproveAIQuestions: false
```

**Request:**
```bash
POST /api/question/generate
(student or educator)
```

**Expected:**
- ✅ Question created as draft
- ✅ Status: draft, Visibility: private
- ✅ Message: "Question generated and pending review"
- ✅ Requires manual activation

---

## Migration Notes

### Existing Questions
- No migration needed
- Existing questions continue to work as-is
- New validation only applies to new questions

### Existing Code
- ✅ ProblemGenerationService unchanged (backward compatible)
- ✅ Question model unchanged
- ✅ Routes unchanged
- ✅ Only controller logic updated

### Frontend Updates Needed
1. **Student Question Generation:**
   - Remove grade/difficulty input fields
   - Show auto-picked values (read-only)
   - Require student profile creation first

2. **Educator/Admin Question Generation:**
   - Add grade input (1-12)
   - Keep difficulty input (1-60)
   - Remove scenarioArchetypeId field

3. **Educator/Admin Manual Creation:**
   - Add grade validation (required)
   - Add difficulty validation (required)

---

## Configuration Reference

### Full questionManagement Section

```javascript
// config/custom.js

module.exports.custom = {
  
  // ... other config ...
  
  questionManagement: {
    // Toggle auto-approval for AI-generated questions
    // true: Questions immediately active and available
    // false: Questions start as draft, need manual activation
    autoApproveAIQuestions: true,
    
    // Default settings for AI-generated questions by role
    aiGenerationDefaults: {
      student: {
        status: 'active',      // Auto-approved
        visibility: 'public'   // Available to all users
      },
      educator: {
        status: 'active',      // Auto-approved
        visibility: 'shared'   // Available to educators/admins
      },
      admin: {
        status: 'active',      // Auto-approved
        visibility: 'shared'   // Available to educators/admins
      }
    },
    
    // Default settings for manually created questions
    // (Always draft regardless of role)
    manualCreationDefaults: {
      status: 'draft',         // Requires manual activation
      visibility: 'private'    // Only creator can see until activated
    }
  },
  
  // ... other config ...
  
};
```

---

## Summary

✅ **scenarioArchetypeId** - Hidden from users, handled internally  
✅ **autoApproveAIQuestions** - Configurable flag in custom.js  
✅ **Grade & Difficulty (Manual)** - Required for educators/admins  
✅ **Grade & Difficulty (Student AI)** - Auto-picked from profile  
✅ **Configuration-Driven** - Easy to adjust without code changes  
✅ **Backward Compatible** - No breaking changes to existing code  

**Result:** Simpler API, better UX, flexible configuration, maintained data integrity! 🎯

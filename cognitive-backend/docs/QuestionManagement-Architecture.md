# Question Management System - Architecture Overview

## Design Philosophy

The Question Management System is built with three core principles:

### 1. **Democratic Question Generation**
Students participate in building the question database through AI-generated questions, creating a continuously growing, real-world question bank.

### 2. **Educational Quality Control**
Educators maintain control through manual creation with draft/activation workflow, ensuring curriculum alignment and quality standards.

### 3. **Historical Integrity**
Questions that have been attempted become immutable, preserving the integrity of student assessment history and analytics.

---

## System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    QUESTION MANAGEMENT SYSTEM                     │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐      ┌──────────────┐      ┌─────────────┐    │
│  │   STUDENTS  │      │  EDUCATORS   │      │   ADMINS    │    │
│  └──────┬──────┘      └──────┬───────┘      └──────┬──────┘    │
│         │                    │                      │            │
│         │                    │                      │            │
│         ▼                    ▼                      ▼            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           QuestionController (Authorization)             │   │
│  │  - Role-based permissions                                │   │
│  │  - Immutability checks                                   │   │
│  │  - Visibility enforcement                                │   │
│  └──────────┬───────────────────────────────┬───────────────┘   │
│             │                               │                    │
│             ▼                               ▼                    │
│  ┌─────────────────────┐        ┌──────────────────────┐       │
│  │ AI Generation Path  │        │ Manual Creation Path │       │
│  │ (All Users)         │        │ (Educators/Admins)   │       │
│  └──────┬──────────────┘        └──────┬───────────────┘       │
│         │                               │                        │
│         ▼                               ▼                        │
│  ┌───────────────────┐          ┌─────────────────┐            │
│  │ ProblemGeneration │          │  Direct Model   │            │
│  │     Service       │          │     Create      │            │
│  └──────┬────────────┘          └──────┬──────────┘            │
│         │                               │                        │
│         └───────────┬───────────────────┘                        │
│                     ▼                                            │
│          ┌──────────────────────┐                               │
│          │   Question Model     │                               │
│          │  - Content           │                               │
│          │  - Metadata          │                               │
│          │  - Status            │                               │
│          │  - Visibility        │                               │
│          └──────────────────────┘                               │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
```

---

## Question Lifecycle

### **Path 1: AI Generation (Students)**

```
Student Request
      ↓
[Validate Input]
      ↓
[Future: Check Quota]
      ↓
[Generate via AI]
      ↓
[Auto-set: status=active, visibility=public]
      ↓
[Save to Database]
      ↓
[Future: Deduct Quota]
      ↓
Public Question Available
```

**Result:**
- ✅ Immediately active and public
- ✅ Available for all users
- ✅ Populates database organically

---

### **Path 2: AI Generation (Educators/Admins)**

```
Educator Request
      ↓
[Validate Input]
      ↓
[Generate via AI]
      ↓
[Auto-set: status=active, visibility=shared]
      ↓
[Save to Database]
      ↓
Shared Question Available
```

**Result:**
- ✅ Immediately active and shared
- ✅ Available to educators and admins
- ✅ Higher trust level than student questions

---

### **Path 3: Manual Creation (Educators/Admins)**

```
Educator Creates
      ↓
[Validate Input]
      ↓
[Auto-set: status=draft, visibility=private]
      ↓
[Save to Database]
      ↓
Draft Question (Not Available)
      ↓
Educator Reviews/Edits
      ↓
[Activate Endpoint]
      ↓
[Update: status=active, visibility=shared]
      ↓
Shared Question Available
```

**Result:**
- ✅ Starts as draft (quality control)
- ✅ Must be manually activated
- ✅ Ensures curriculum alignment

---

## Immutability System

### **The Problem**
How do we maintain historical integrity while allowing question improvements?

### **The Solution**
Questions with attempts become **immutable** (read-only).

```
┌────────────────────────────────────────────────────────┐
│              QUESTION STATE TRANSITIONS                 │
├────────────────────────────────────────────────────────┤
│                                                         │
│  ┌───────┐    activate    ┌────────┐   first attempt  │
│  │ draft │ ─────────────→ │ active │ ────────────────→│
│  └───┬───┘                └───┬────┘                   │
│      │                        │                         │
│      │                        │                         │
│      │  (no attempts)         │  (no attempts)          │
│      ├─────────┐              ├─────────┐               │
│      │ UPDATE  │              │ UPDATE  │               │
│      │ DELETE  │              │ DELETE  │               │
│      └─────────┘              └─────────┘               │
│                                    │                     │
│                                    │  deactivate         │
│                          ┌─────────▼─────────┐          │
│                          │  active (attempts) │          │
│                          │   [IMMUTABLE]      │          │
│                          └─────────┬──────────┘          │
│                                    │                     │
│                                    │  deactivate only    │
│                                    ▼                     │
│                          ┌──────────────────┐            │
│                          │    inactive      │            │
│                          │  [IMMUTABLE]     │            │
│                          └──────────────────┘            │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### **Immutability Rules**

| Has Attempts? | Can Edit? | Can Delete? | Can Deactivate? |
|---------------|-----------|-------------|-----------------|
| ❌ No | ✅ Yes | ✅ Yes | ✅ Yes |
| ✅ Yes | ❌ No | ❌ No | ✅ Yes |

### **Why Immutability?**

1. **Historical Accuracy**
   - Student responses are linked to specific question versions
   - Analytics rely on consistent question content
   - Retroactive changes would invalidate past assessments

2. **Fair Assessment**
   - Students who took assessment earlier vs later see same question
   - No accidental difficulty adjustments post-assessment
   - Transparent evaluation criteria

3. **Audit Trail**
   - Complete history of what was asked and when
   - Regulatory compliance for educational institutions
   - Defensible grading if challenged

---

## Visibility & Access Control

### **Visibility Levels**

| Level | Who Can See | Use Case |
|-------|-------------|----------|
| **public** | All authenticated users | Student-generated questions, general question bank |
| **shared** | Educators, Admins | Educator-created questions, curriculum content |
| **private** | Creator only | Draft questions, work-in-progress |

### **Status-Based Access**

```
┌──────────────────────────────────────────────────────────────┐
│                    ACCESS CONTROL MATRIX                      │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Status: ACTIVE                                               │
│  ┌─────────────┬─────────┬──────────┬────────┐              │
│  │ Visibility  │ Student │ Educator │ Admin  │              │
│  ├─────────────┼─────────┼──────────┼────────┤              │
│  │ public      │   ✅    │    ✅    │   ✅   │              │
│  │ shared      │   ❌    │    ✅    │   ✅   │              │
│  │ private     │  owner  │   owner  │  ✅    │              │
│  └─────────────┴─────────┴──────────┴────────┘              │
│                                                               │
│  Status: INACTIVE                                             │
│  ┌─────────────────────────────────────────────┐            │
│  │ Creator           →  ✅ Can view            │            │
│  │ Admin             →  ✅ Can view            │            │
│  │ Student (attempt) →  ✅ Can view            │            │
│  │ Others            →  ❌ Cannot view         │            │
│  └─────────────────────────────────────────────┘            │
│                                                               │
│  Status: DRAFT                                                │
│  ┌─────────────────────────────────────────────┐            │
│  │ Creator           →  ✅ Can view/edit       │            │
│  │ Admin             →  ✅ Can view/edit       │            │
│  │ Others            →  ❌ Cannot view         │            │
│  └─────────────────────────────────────────────┘            │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## Role-Based Workflows

### **Student Workflow**

```
┌─────────────────────────────────────────┐
│  STUDENT: AI Question Generation        │
├─────────────────────────────────────────┤
│                                          │
│  1. Click "Generate Practice Question"  │
│          ↓                               │
│  2. Select topics and difficulty        │
│          ↓                               │
│  3. AI generates question               │
│          ↓                               │
│  4. Question auto-approved              │
│          ↓                               │
│  5. Immediately available for practice  │
│          ↓                               │
│  6. Added to public question bank       │
│                                          │
└─────────────────────────────────────────┘
```

**Student Benefits:**
- ✅ Unlimited practice questions (future: quota-based)
- ✅ Personalized to their learning level
- ✅ Contributes to platform growth
- ✅ Instant feedback

---

### **Educator Workflow (AI Generation)**

```
┌─────────────────────────────────────────┐
│  EDUCATOR: AI Question Generation       │
├─────────────────────────────────────────┤
│                                          │
│  1. Click "Generate Question for Class" │
│          ↓                               │
│  2. Specify curriculum requirements     │
│          ↓                               │
│  3. AI generates question               │
│          ↓                               │
│  4. Question auto-approved              │
│          ↓                               │
│  5. Available to all educators          │
│          ↓                               │
│  6. Can use in assessments              │
│                                          │
└─────────────────────────────────────────┘
```

---

### **Educator Workflow (Manual Creation)**

```
┌────────────────────────────────────────────┐
│  EDUCATOR: Manual Question Creation        │
├────────────────────────────────────────────┤
│                                             │
│  1. Click "Create Question"                │
│          ↓                                  │
│  2. Enter question details manually        │
│          ↓                                  │
│  3. Save as DRAFT                          │
│          ↓                                  │
│  4. Review and refine                      │
│          ↓                                  │
│  5. Click "Activate"                       │
│          ↓                                  │
│  6. Question becomes ACTIVE + SHARED       │
│          ↓                                  │
│  7. Available to all educators             │
│          ↓                                  │
│  8. Can use in assessments                 │
│                                             │
│  ┌─────────────────────────────────────┐  │
│  │ If question gets attempts:          │  │
│  │   → Becomes IMMUTABLE               │  │
│  │   → Can only DEACTIVATE             │  │
│  │   → Cannot EDIT or DELETE           │  │
│  └─────────────────────────────────────┘  │
│                                             │
└────────────────────────────────────────────┘
```

---

## Future: Quota System

### **Quota Architecture (Not Implemented Yet)**

```
┌────────────────────────────────────────────────────────┐
│              QUOTA MANAGEMENT LAYER                     │
├────────────────────────────────────────────────────────┤
│                                                         │
│  Student Request                                        │
│       ↓                                                 │
│  ┌────────────────────────────┐                        │
│  │ QuestionController          │                       │
│  │   - Authenticate            │                       │
│  │   - Check user role         │                       │
│  └────────────┬────────────────┘                       │
│               ↓                                         │
│         Is Student?                                     │
│         ↙        ↘                                      │
│      Yes          No                                    │
│       ↓            ↓                                    │
│  ┌────────┐   Skip Quota                               │
│  │ Quota  │   (Educator/Admin)                         │
│  │ Check  │        ↓                                    │
│  └───┬────┘    Generate                                │
│      ↓                                                  │
│  Has Quota?                                             │
│    ↙      ↘                                             │
│  Yes       No                                           │
│   ↓         ↓                                           │
│ Generate  403 Error                                     │
│   ↓                                                     │
│ Deduct Quota                                            │
│                                                         │
└────────────────────────────────────────────────────────┘
```

### **Quota Service (Future)**

```javascript
// Future: QuotaService.js

module.exports = {
  
  // Check if user has available quota
  checkQuota: async function(userId, action) {
    const userPlan = await UserPlan.findOne({ userId });
    const usage = await this.getCurrentUsage(userId, action);
    
    return usage.today < userPlan.dailyLimit;
  },
  
  // Deduct quota after successful generation
  deductQuota: async function(userId, action) {
    await QuotaUsage.create({
      userId,
      action,
      timestamp: new Date()
    });
  },
  
  // Get current usage
  getCurrentUsage: async function(userId, action) {
    // Count usage today and this month
    // Return { today: 5, thisMonth: 32 }
  },
  
  // Reset quota (cron job)
  resetDailyQuota: async function() {
    // Reset all users' daily counters
  }
  
};
```

### **Plan Tiers (Future)**

```javascript
// Future: config/plans.js

module.exports.plans = {
  
  free: {
    name: 'Free',
    questionsPerDay: 5,
    questionsPerMonth: 50,
    features: ['basic-questions', 'practice-mode']
  },
  
  basic: {
    name: 'Basic',
    price: 9.99,
    questionsPerDay: 20,
    questionsPerMonth: 200,
    features: ['basic-questions', 'practice-mode', 'progress-tracking']
  },
  
  premium: {
    name: 'Premium',
    price: 19.99,
    questionsPerDay: 100,
    questionsPerMonth: 1000,
    features: ['all-question-types', 'practice-mode', 'progress-tracking', 'ai-tutor']
  },
  
  educator: {
    name: 'Educator',
    price: 29.99,
    questionsPerDay: Infinity,
    questionsPerMonth: Infinity,
    features: ['unlimited-generation', 'class-management', 'analytics']
  }
  
};
```

---

## Database Growth Strategy

### **Organic Database Population**

```
Traditional Approach:
┌─────────────────────────────────────────┐
│  Seed questions from:                   │
│  - Question banks                       │
│  - Textbooks                            │
│  - Manual creation                      │
│  → Static, limited coverage             │
└─────────────────────────────────────────┘

Our Approach:
┌─────────────────────────────────────────┐
│  Student-generated questions:           │
│  - Real learning needs                  │
│  - Diverse topics                       │
│  - Continuous growth                    │
│  - Adaptive to curriculum changes       │
│  → Dynamic, expanding coverage          │
└─────────────────────────────────────────┘
```

### **Growth Metrics**

Assuming 1000 students, each generating 5 questions/day:

```
Day 1:    5,000 questions
Week 1:   35,000 questions
Month 1:  150,000 questions
Year 1:   1,825,000 questions
```

With AI generation quality + educator curation = **High-quality, ever-growing question bank**

---

## Security Considerations

### **1. Authorization Checks**

Every endpoint validates:
- ✅ User is authenticated (JWT token)
- ✅ User has required role
- ✅ User has permission for specific resource

### **2. Immutability Enforcement**

```javascript
// Attempt count check before edit/delete
const attemptCount = await AnswerSnapshot.count({ 
  questionId: questionId 
});

if (attemptCount > 0) {
  return res.status(403).json({
    error: 'Immutable question',
    message: 'Cannot edit question with attempts'
  });
}
```

### **3. Visibility Filtering**

```javascript
// List endpoint applies role-based filters
if (userRole === 'student') {
  criteria.or = [
    { visibility: 'public', status: 'active' },
    { createdBy: userId }
  ];
}
```

### **4. Input Validation**

- Difficulty level: 1-60 range
- Question type: enum validation
- Required fields: enforced at controller level
- Protected fields: cannot be manually set

---

## Performance Considerations

### **1. Indexing Strategy**

```javascript
// Recommended indexes for Question model
{
  status: 1,
  visibility: 1,
  domain: 1,
  topics: 1,
  difficultyLevel: 1,
  createdBy: 1,
  createdAt: -1
}
```

### **2. Query Optimization**

- Pagination limits (max 100 results)
- Indexed fields in where clauses
- Lazy loading of question content
- Caching for frequently accessed questions

### **3. AI Generation**

- Async processing for long generations
- Timeout limits (30 seconds)
- Provider fallback (OpenAI → Claude → Ollama)
- Rate limiting per user

---

## Integration Points

### **1. ProblemGenerationService**

```javascript
// Already implemented - seamless integration
const question = await ProblemGenerationService.generateProblem({
  topics,
  domain,
  difficultyLevel,
  questionType,
  assessmentType,
  createdBy: userId
});
```

### **2. AnswerSnapshot Model**

```javascript
// Immutability check
const attemptCount = await AnswerSnapshot.count({ 
  questionId: questionId 
});
```

### **3. Assessment System**

```javascript
// Questions linked to assessments
const assessment = await Assessment.findOne({ id: assessmentId })
  .populate('questionIds');
```

---

## Testing Strategy

### **Unit Tests**

- [ ] Controller authorization logic
- [ ] Immutability checks
- [ ] Visibility filtering
- [ ] Input validation

### **Integration Tests**

- [ ] AI generation flow (student)
- [ ] Manual creation flow (educator)
- [ ] Activation workflow
- [ ] Deactivation with attempts

### **E2E Tests**

- [ ] Student generates and attempts question
- [ ] Educator creates, activates, deactivates
- [ ] Admin manages all questions
- [ ] Immutability enforcement

---

## Summary

The Question Management System provides:

✅ **Democratic Participation**: Students generate questions through AI  
✅ **Quality Control**: Educators curate through manual creation + draft workflow  
✅ **Historical Integrity**: Immutability protects assessment validity  
✅ **Flexible Access**: Role-based visibility and permissions  
✅ **Scalable Growth**: Organic database population through usage  
✅ **Future-Ready**: Quota system hooks in place for monetization  

**Result**: A living, growing question bank that serves both learners and educators while maintaining educational quality and assessment integrity.

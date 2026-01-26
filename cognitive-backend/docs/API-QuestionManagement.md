# Question Management API Documentation

## Overview
API endpoints for AI-powered question generation and manual question management. Supports role-based access control and question lifecycle management.

## Authentication
All requests must include a valid JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Question Generation Rules

### 1. **Students**
- ✅ Can generate questions using AI
- ✅ Generated questions are **auto-approved** and **public**
- ✅ Questions populate the database gradually (real-time data)
- 🔮 Future: Limited by quota/plan

### 2. **Educators & Admins**
- ✅ Can generate questions using AI (unlimited)
- ✅ Can create questions manually
- ✅ Manual questions start as **draft** by default
- ✅ Must manually activate questions to make them live

### 3. **Question Immutability**
- ⚠️ Questions with attempts are **IMMUTABLE** (cannot be edited)
- ✅ Can be **deactivated** (not available for new attempts)
- ✅ Deactivated questions remain viewable by:
  - Educators who created them
  - Students who attempted them
- ❌ Cannot be used in new attempts

---

## Endpoints

## 1. Generate Question (AI)

**POST** `/api/question/generate`

Generate a question using AI. Available to all authenticated users.

### Authorization
- **Students**: Questions auto-approved as `active` and `public`
- **Educators/Admins**: Questions auto-approved as `active` and `shared`

### Request Body

```json
{
  "topics": ["fractions", "decimals"],           // REQUIRED - Array of topics
  "domain": "Mathematics",                       // REQUIRED - Subject domain
  "difficultyLevel": 25,                         // REQUIRED - 1-60 scale
  "questionType": "multiple-choice",             // REQUIRED - Question type
  "assessmentType": "traditional",               // REQUIRED - traditional|thinking-profiling|hybrid
  "scenarioArchetypeId": "AMBIGUOUS_REQUIREMENTS", // Required if thinking-profiling
  "language": "en",                              // Optional - Default: 'en'
  "temperature": 0.7,                            // Optional - AI temperature
  "studentContext": {                            // Optional
    "weakAreas": ["recursion"],
    "grade": 8
  },
  "topicContext": {},                            // Optional
  "cohortContext": {},                           // Optional
  "assessmentContext": {}                        // Optional
}
```

### Valid Question Types
- `multiple-choice`
- `multiple-select`
- `true-false`
- `short-answer`
- `essay`
- `numeric`
- `fill-blank`
- `matching`
- `ordering`
- `code`
- `scenario`
- `interactive`

### Response (201 Created)

```json
{
  "message": "Question generated successfully",
  "question": {
    "id": "uuid",
    "title": "Q3.5 - Fraction Addition",
    "type": "multiple-choice",
    "problemStatement": "What is 1/2 + 1/4?",
    "answerOptions": [
      { "id": "a", "text": "1/2", "isCorrect": false },
      { "id": "b", "text": "3/4", "isCorrect": true },
      { "id": "c", "text": "2/6", "isCorrect": false },
      { "id": "d", "text": "1/8", "isCorrect": false }
    ],
    "correctAnswer": { "selectedId": "b" },
    "domain": "Mathematics",
    "topics": ["fractions", "decimals"],
    "difficultyLevel": 25,
    "status": "active",
    "visibility": "public",
    "createdBy": "user-id",
    "metadata": {
      "generationType": "ai",
      "generatedBy": "student",
      "quotaDeducted": true
    },
    "createdAt": "2026-01-27T10:00:00.000Z"
  }
}
```

### Error Responses
- `400 Bad Request` - Missing required fields or validation error
- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - AI generation failed

---

## 2. Create Question Manually

**POST** `/api/question/create`

Create a question manually. **Educators and Admins only.**

### Authorization
- ✅ Educators
- ✅ Admins
- ❌ Students

### Request Body

```json
{
  "title": "Q3.5 - Fraction Addition",           // REQUIRED
  "type": "multiple-choice",                     // REQUIRED
  "problemStatement": "What is 1/2 + 1/4?",      // REQUIRED
  "context": "Optional context or story...",     // Optional
  "instructions": "Select the correct answer",   // Optional
  "answerOptions": [                             // Required for MCQ
    { "id": "a", "text": "1/2", "isCorrect": false },
    { "id": "b", "text": "3/4", "isCorrect": true },
    { "id": "c", "text": "2/6", "isCorrect": false },
    { "id": "d", "text": "1/8", "isCorrect": false }
  ],
  "correctAnswer": { "selectedId": "b" },        // REQUIRED
  "domain": "Mathematics",                       // REQUIRED
  "topics": ["fractions"],                       // Optional
  "difficultyLevel": 25,                         // REQUIRED - 1-60
  "estimatedTimeMinutes": 2,                     // Optional
  "source": "Custom textbook problem",           // Optional
  "tags": ["grade-3", "addition"],               // Optional
  "assessmentIntent": {                          // Optional
    "evaluationWeightage": {
      "contentAccuracy": 0.7,
      "communication": 0.3
    }
  }
}
```

### Response (201 Created)

```json
{
  "message": "Question created successfully as draft. Use activate endpoint to make it available.",
  "question": {
    "id": "uuid",
    "title": "Q3.5 - Fraction Addition",
    "status": "draft",
    "visibility": "private",
    "createdBy": "educator-id",
    "metadata": {
      "generationType": "manual",
      "createdByRole": "educator"
    },
    "createdAt": "2026-01-27T10:00:00.000Z"
  }
}
```

### Error Responses
- `400 Bad Request` - Missing required fields or validation error
- `403 Forbidden` - User is not educator/admin
- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Creation failed

---

## 3. Activate Question

**POST** `/api/question/:id/activate`

Activate a draft question to make it available for use. **Educators and Admins only.**

### Authorization
- ✅ Question creator
- ✅ Admins (can activate any question)
- ❌ Other users

### Response (200 OK)

```json
{
  "message": "Question activated successfully",
  "question": {
    "id": "uuid",
    "status": "active",
    "visibility": "shared",
    "metadata": {
      "activatedAt": "2026-01-27T10:30:00.000Z",
      "activatedBy": "educator-id"
    }
  }
}
```

### Error Responses
- `400 Bad Request` - Question is not in draft status
- `403 Forbidden` - Not creator or admin
- `404 Not Found` - Question not found
- `401 Unauthorized` - Invalid or missing token

---

## 4. Deactivate Question

**POST** `/api/question/:id/deactivate`

Deactivate a question to make it unavailable for new attempts. **Educators and Admins only.**

### Authorization
- ✅ Question creator
- ✅ Admins (can deactivate any question)
- ❌ Other users

### Request Body (Optional)

```json
{
  "reason": "Contains outdated curriculum information"
}
```

### Response (200 OK)

```json
{
  "message": "Question deactivated successfully",
  "question": {
    "id": "uuid",
    "status": "inactive",
    "metadata": {
      "deactivatedAt": "2026-01-27T11:00:00.000Z",
      "deactivatedBy": "educator-id",
      "deactivationReason": "Contains outdated curriculum information",
      "hasAttempts": true,
      "immutable": true
    }
  },
  "info": "Question has been attempted and is now immutable. It will remain viewable to students who attempted it."
}
```

### Deactivation Rules
- ✅ Question becomes `inactive`
- ✅ Not available for new attempts
- ✅ Original content preserved (immutable)
- ✅ Viewable by:
  - Question creator
  - Admins
  - Students who attempted it
- ❌ Cannot be used in new assessments

### Error Responses
- `400 Bad Request` - Question is already inactive
- `403 Forbidden` - Not creator or admin
- `404 Not Found` - Question not found
- `401 Unauthorized` - Invalid or missing token

---

## 5. Update Question

**PUT** `/api/question/:id`

Update a question. **Educators and Admins only.**

### Authorization
- ✅ Question creator
- ✅ Admins (can update any question)
- ❌ Other users

### Immutability Rules
- ⚠️ **Cannot edit questions with attempts**
- ✅ Can only update draft questions with no attempts
- 💡 If question has attempts, you must deactivate it instead

### Request Body

```json
{
  "title": "Updated title",
  "problemStatement": "Updated problem statement",
  "answerOptions": [...],
  "difficultyLevel": 30,
  "tags": ["updated-tag"]
}
```

### Response (200 OK)

```json
{
  "message": "Question updated successfully",
  "question": {
    "id": "uuid",
    "version": 2,
    "metadata": {
      "lastEditedAt": "2026-01-27T11:30:00.000Z",
      "lastEditedBy": "educator-id"
    }
  }
}
```

### Error Responses
- `400 Bad Request` - Validation error
- `403 Forbidden` - Question has attempts (immutable) or not creator
- `404 Not Found` - Question not found
- `401 Unauthorized` - Invalid or missing token

---

## 6. Delete Question

**DELETE** `/api/question/:id`

Permanently delete a question. **Educators and Admins only.**

### Authorization
- ✅ Question creator
- ✅ Admins (can delete any question)
- ❌ Other users

### Deletion Rules
- ✅ Can **ONLY** delete questions with **NO attempts**
- ❌ Questions with attempts **CANNOT be deleted**
- 💡 If question has attempts, deactivate it instead
- ⚠️ Permanent deletion (cannot be undone)

### Response (200 OK)

```json
{
  "message": "Question deleted successfully"
}
```

### Error Responses
- `403 Forbidden` - Question has attempts or not creator
- `404 Not Found` - Question not found
- `401 Unauthorized` - Invalid or missing token

---

## 7. Get Single Question

**GET** `/api/question/:id`

Retrieve a single question. All authenticated users.

### Visibility Rules

| Status | Visibility | Who Can See |
|--------|-----------|-------------|
| Active | Public | Everyone |
| Active | Shared | Educators, Admins |
| Active | Private | Creator only |
| Inactive | Any | Creator, Admin, Students who attempted it |
| Draft | Private | Creator, Admin |

### Response (200 OK)

```json
{
  "question": {
    "id": "uuid",
    "title": "Q3.5 - Fraction Addition",
    "type": "multiple-choice",
    "problemStatement": "What is 1/2 + 1/4?",
    "answerOptions": [...],
    "correctAnswer": {...},
    "domain": "Mathematics",
    "topics": ["fractions"],
    "difficultyLevel": 25,
    "status": "active",
    "visibility": "public",
    "createdBy": "user-id",
    "createdAt": "2026-01-27T10:00:00.000Z"
  }
}
```

### Error Responses
- `403 Forbidden` - No permission to view this question
- `404 Not Found` - Question not found
- `401 Unauthorized` - Invalid or missing token

---

## 8. List Questions

**GET** `/api/questions`

List questions with filtering and pagination. All authenticated users.

### Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `domain` | String | Filter by domain | `Mathematics` |
| `topics` | String | Comma-separated topics | `fractions,decimals` |
| `difficultyMin` | Number | Minimum difficulty (1-60) | `20` |
| `difficultyMax` | Number | Maximum difficulty (1-60) | `40` |
| `type` | String | Question type | `multiple-choice` |
| `status` | String | Status (educators/admins only) | `active` |
| `visibility` | String | Visibility (educators/admins only) | `public` |
| `createdBy` | String | Creator user ID (educators/admins only) | `uuid` |
| `limit` | Number | Results per page (max: 100) | `20` |
| `skip` | Number | Number to skip (pagination) | `0` |

### Role-Based Filtering

**Students:**
- See: Public active questions OR their own questions

**Educators:**
- See: Public questions, shared questions, their own questions

**Admins:**
- See: All questions

### Example Request

```
GET /api/questions?domain=Mathematics&difficultyMin=20&difficultyMax=40&limit=10&skip=0
```

### Response (200 OK)

```json
{
  "questions": [
    {
      "id": "uuid",
      "title": "Q3.5 - Fraction Addition",
      "type": "multiple-choice",
      "domain": "Mathematics",
      "difficultyLevel": 25,
      "status": "active",
      "visibility": "public",
      "createdAt": "2026-01-27T10:00:00.000Z"
    },
    // ... more questions
  ],
  "total": 42,
  "limit": 10,
  "skip": 0
}
```

### Error Responses
- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Query failed

---

## Question Lifecycle

```
┌─────────────────────────────────────────────────────────┐
│                   QUESTION LIFECYCLE                     │
└─────────────────────────────────────────────────────────┘

AI Generation (Student):
  ┌────────────┐
  │   CREATE   │ → Auto-approved → [active + public]
  └────────────┘

AI Generation (Educator/Admin):
  ┌────────────┐
  │   CREATE   │ → Auto-approved → [active + shared]
  └────────────┘

Manual Creation (Educator/Admin):
  ┌────────────┐     ┌──────────┐     ┌────────┐
  │   CREATE   │ →   │  [draft] │ →   │ ACTIVATE│ → [active + shared]
  └────────────┘     └──────────┘     └────────┘
                           │
                           └── DELETE (if no attempts)

Active Question:
  ┌────────────┐     ┌────────────┐
  │  [active]  │ →   │ DEACTIVATE │ → [inactive]
  └────────────┘     └────────────┘
        │                   │
        │                   └── Viewable by creator, admin, students who attempted
        │
        └── If NO attempts: CAN UPDATE or DELETE
        └── If HAS attempts: IMMUTABLE (can only deactivate)
```

---

## Usage Examples

### Example 1: Student Generates Question (AI)

```bash
curl -X POST https://api.example.com/api/question/generate \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "topics": ["binary search", "algorithms"],
    "domain": "Computer Science",
    "difficultyLevel": 30,
    "questionType": "multiple-choice",
    "assessmentType": "traditional"
  }'

# Response: Question auto-approved as active + public
```

### Example 2: Educator Creates Question Manually

```bash
# Step 1: Create as draft
curl -X POST https://api.example.com/api/question/create \
  -H "Authorization: Bearer EDUCATOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Q5.2 - Sorting Algorithms",
    "type": "multiple-choice",
    "problemStatement": "Which sorting algorithm has O(n log n) average time complexity?",
    "answerOptions": [
      { "id": "a", "text": "Bubble Sort", "isCorrect": false },
      { "id": "b", "text": "Merge Sort", "isCorrect": true },
      { "id": "c", "text": "Selection Sort", "isCorrect": false }
    ],
    "correctAnswer": { "selectedId": "b" },
    "domain": "Computer Science",
    "difficultyLevel": 35
  }'

# Response: Question created as draft

# Step 2: Activate question
curl -X POST https://api.example.com/api/question/{question-id}/activate \
  -H "Authorization: Bearer EDUCATOR_TOKEN"

# Response: Question activated and available for use
```

### Example 3: Deactivate Question with Attempts

```bash
curl -X POST https://api.example.com/api/question/{question-id}/deactivate \
  -H "Authorization: Bearer EDUCATOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Outdated content - new curriculum standards"
  }'

# Response: Question deactivated, marked as immutable
```

### Example 4: List Questions with Filters

```bash
curl -X GET "https://api.example.com/api/questions?domain=Mathematics&difficultyMin=20&difficultyMax=40&type=multiple-choice&limit=20&skip=0" \
  -H "Authorization: Bearer USER_TOKEN"

# Response: Paginated list of questions matching criteria
```

### Example 5: Try to Edit Question with Attempts (Fails)

```bash
curl -X PUT https://api.example.com/api/question/{question-id} \
  -H "Authorization: Bearer EDUCATOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "problemStatement": "Updated statement"
  }'

# Response: 403 Forbidden
# {
#   "error": "Immutable question",
#   "message": "This question has been attempted and cannot be edited. You can deactivate it instead.",
#   "attemptCount": 15
# }
```

---

## Key Concepts

### 1. Question Status

| Status | Description | Can Edit | Can Delete | Available for Attempts |
|--------|-------------|----------|------------|----------------------|
| `draft` | Created but not activated | ✅ Yes | ✅ Yes | ❌ No |
| `active` | Live and available | ⚠️ If no attempts | ⚠️ If no attempts | ✅ Yes |
| `inactive` | Deactivated | ❌ No | ❌ No | ❌ No |

### 2. Question Visibility

| Visibility | Who Can See |
|-----------|------------|
| `public` | Everyone (all authenticated users) |
| `shared` | Educators and Admins |
| `private` | Creator only |

### 3. Immutability Rules

✅ **Can Edit/Delete:**
- Draft questions (no attempts)
- Active questions with no attempts

❌ **Cannot Edit/Delete:**
- Questions with attempts (immutable)
- Must deactivate instead

💡 **Why Immutability?**
- Preserves historical data integrity
- Student attempts reference original question
- Prevents retroactive changes to completed assessments

### 4. Role Permissions

| Action | Student | Educator | Admin |
|--------|---------|----------|-------|
| Generate (AI) | ✅ Public | ✅ Shared | ✅ Shared |
| Create Manual | ❌ | ✅ Draft | ✅ Draft |
| Activate | ❌ | ✅ Own | ✅ All |
| Deactivate | ❌ | ✅ Own | ✅ All |
| Update | ❌ | ✅ Own (no attempts) | ✅ All (no attempts) |
| Delete | ❌ | ✅ Own (no attempts) | ✅ All (no attempts) |
| View | ✅ Public/Own | ✅ Public/Shared/Own | ✅ All |

---

## Future Enhancements

### Quota System (Students)
```javascript
// Future implementation
{
  "error": "Quota exceeded",
  "message": "You have reached your daily question generation limit (5/5 used)",
  "resetAt": "2026-01-28T00:00:00.000Z",
  "upgradeUrl": "/plans/upgrade",
  "currentPlan": "free",
  "limits": {
    "daily": 5,
    "monthly": 50,
    "used": {
      "today": 5,
      "thisMonth": 32
    }
  }
}
```

---

## Notes

1. **AI Generation**: Uses ProblemGenerationService with multi-provider support (OpenAI, Claude, Ollama)
2. **Automatic Approval**: AI-generated questions are auto-approved to encourage database growth
3. **Manual Review**: Educators can manually create and review before activating
4. **Historical Integrity**: Questions with attempts cannot be modified to preserve assessment validity
5. **Gradual Database Population**: Student-generated questions continuously enrich the question bank
6. **Flexible Visibility**: Role-based access ensures appropriate question sharing

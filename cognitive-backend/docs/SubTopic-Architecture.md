# SubTopic Architecture - Data Model & Relationships

## Entity Relationship Diagram

```
┌─────────────────────┐
│      Topic          │
│                     │
│ - id (PK)           │
│ - name              │
│ - slug (unique)     │
│ - description       │
│ - domain[]          │
│ - isActive          │
└──────┬──────────────┘
       │
       │ N:N (Topics <-> SubTopics, many-to-many relationship)
       │     A sub-topic can belong to multiple topics
       ▼
┌─────────────────────────────┐
│      SubTopic               │
│                             │
│ - id (PK)                   │
│ - topicIds[] (FK array) ──┐ │  ← Array of Topic IDs
│ - slug (unique)           │ │
│ - name                    │ │
│ - description             │ │
│ - complexity              │ │
│ - keywords[]              │ │
│ - prerequisites[] ────┐   │ │
│ - learningOutcomes[]  │   │ │
│ - isActive            │   │ │
└───────────┬───────────┘   │ │
            │               │ │
            │ Self-ref      │ │
            └───────────────┘ │
                              │
       ┌──────────────────────┘
       │ N:N (SubTopics referenced in SkillMatrix)
       │
       ▼
┌─────────────────────────────┐
│     SkillMatrix             │
│                             │
│ - id (PK)                   │
│ - topicId (FK)              │
│ - grade                     │
│ - gradeOrder                │
│ - stage                     │
│ - board                     │
│ - subTopics[] ───────┐      │  ← Array of SubTopic slugs
│ - learningObjectives[]│      │
│ - isActive            │      │
└───────────────────────┘      │
                               │
                               │ References by slug
                               └────────────┐
                                            │
                                            ▼
                               ┌────────────────────┐
                               │  SubTopic lookup   │
                               │  by slug           │
                               └────────────────────┘
```

## Data Flow

### Creating a Skill Matrix (New Architecture)

```
┌─────────────┐
│   Admin UI  │
└──────┬──────┘
       │
       │ 1. Create/Select SubTopics
       │
       ▼
┌──────────────────────────────────────────┐
│  POST /api/sub-topics                    │
│  { topicIds: ["xyz789"], name, ...}      │  ← Can include multiple topics
└──────┬───────────────────────────────────┘
       │
       │ Returns: { slug: "linear-equations" }
       │
       ▼
┌──────────────────────────────────────────┐
│  SubTopic Table                          │
│  ┌────────────────────────────────────┐  │
│  │ id: "abc123"                       │  │
│  │ slug: "linear-equations"           │  │
│  │ topicIds: ["xyz789"]               │  │  ← Array of topic IDs
│  │ name: "Linear Equations"           │  │
│  │ complexity: "basic"                │  │
│  └────────────────────────────────────┘  │
└──────┬───────────────────────────────────┘
       │
       │ 2. Create SkillMatrix with slug references
       │
       ▼
┌─────────────────────────────────────────────┐
│  POST /api/topics/:id/skills                │
│  {                                          │
│    grade: "GRADE_8",                        │
│    subTopics: [                             │
│      "linear-equations",                    │
│      "quadratic-equations"                  │
│    ]                                        │
│  }                                          │
└──────┬──────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────┐
│  SkillMatrix Table                       │
│  ┌────────────────────────────────────┐  │
│  │ id: "def456"                       │  │
│  │ topicId: "xyz789"                  │  │
│  │ grade: "GRADE_8"                   │  │
│  │ subTopics: [                       │  │
│  │   "linear-equations",              │  │
│  │   "quadratic-equations"            │  │
│  │ ]                                  │  │
│  └────────────────────────────────────┘  │
└───────────────────────────────────────────┘
```

### Retrieving a Skill Matrix with SubTopic Details

```
┌─────────────┐
│   Frontend  │
└──────┬──────┘
       │
       │ 1. Fetch SkillMatrix
       │
       ▼
┌──────────────────────────────────────────┐
│  GET /api/topics/:id/skills              │
└──────┬───────────────────────────────────┘
       │
       │ Returns: {
       │   skillMatrix: [{
       │     id: "def456",
       │     grade: "GRADE_8",
       │     subTopics: ["linear-equations", "quadratic-equations"]
       │   }]
       │ }
       │
       ▼
┌──────────────────────────────────────────┐
│  Frontend: Extract sub-topic slugs       │
│  const slugs = skillMatrix[0].subTopics  │
└──────┬───────────────────────────────────┘
       │
       │ 2. Fetch full SubTopic details
       │
       ▼
┌──────────────────────────────────────────┐
│  POST /api/sub-topics/by-slugs           │
│  { slugs: ["linear-equations", ...] }    │
└──────┬───────────────────────────────────┘
       │
       │ Returns: {
       │   subTopics: [
       │     {
       │       id: "abc123",
       │       slug: "linear-equations",
       │       name: "Linear Equations",
       │       description: "...",
       │       complexity: "basic",
       │       keywords: [...]
       │     },
       │     ...
       │   ]
       │ }
       │
       ▼
┌──────────────────────────────────────────┐
│  Frontend: Display skill matrix with    │
│  full sub-topic details                 │
└──────────────────────────────────────────┘
```

## Comparison: Old vs New

### OLD: Embedded Objects

```json
{
  "skillMatrix": {
    "id": "def456",
    "topicId": "xyz789",
    "grade": "GRADE_8",
    "subTopics": [
      {
        "name": "Linear Equations",
        "description": "Solving linear equations with one variable",
        "complexity": "basic",
        "keywords": ["linear", "equation", "variable"]
      },
      {
        "name": "Quadratic Equations",
        "description": "Introduction to quadratic equations",
        "complexity": "intermediate",
        "keywords": ["quadratic", "equation", "polynomial"]
      }
    ]
  }
}
```

**Problems:**
- ❌ Data duplication (same sub-topic defined multiple times)
- ❌ Inconsistent definitions across skill matrices
- ❌ Hard to update (must find all occurrences)
- ❌ No reusability
- ❌ Large payload sizes
- ❌ Can't query sub-topics independently

### NEW: Normalized References

```json
// SkillMatrix
{
  "id": "def456",
  "topicId": "xyz789",
  "grade": "GRADE_8",
  "subTopics": [
    "linear-equations",
    "quadratic-equations"
  ]
}

// SubTopic records (separate table)
[
  {
    "id": "abc123",
    "slug": "linear-equations",
    "topicId": "xyz789",
    "name": "Linear Equations",
    "description": "Solving linear equations with one variable",
    "complexity": "basic",
    "keywords": ["linear", "equation", "variable"],
    "prerequisites": []
  },
  {
    "id": "abc124",
    "slug": "quadratic-equations",
    "topicId": "xyz789",
    "name": "Quadratic Equations",
    "description": "Introduction to quadratic equations",
    "complexity": "intermediate",
    "keywords": ["quadratic", "equation", "polynomial"],
    "prerequisites": ["linear-equations"]
  }
]
```

**Benefits:**
- ✅ Single source of truth
- ✅ Consistent definitions
- ✅ Easy updates (one place)
- ✅ Full reusability
- ✅ Smaller payloads
- ✅ Independent querying
- ✅ Better relationships (prerequisites, grade ranges)

## Query Examples

### 1. Get all sub-topics for a topic
```javascript
GET /api/topics/:topicId/sub-topics

// Returns all sub-topics belonging to the topic
```

### 2. Get sub-topics by complexity level
```javascript
GET /api/sub-topics?topicId=xyz789&complexity=basic

// Returns only basic-level sub-topics for the topic
```

### 3. Get sub-topics for a grade range
```javascript
GET /api/sub-topics?minGrade=6&maxGrade=8

// Returns sub-topics applicable to grades 6-8
```

### 4. Get full details for skill matrix sub-topics
```javascript
// Step 1: Get skill matrix
GET /api/topics/:id/skills/:grade
// Returns: { subTopics: ["linear-equations", "quadratic-equations"] }

// Step 2: Get full sub-topic details
POST /api/sub-topics/by-slugs
{ slugs: ["linear-equations", "quadratic-equations"] }
// Returns: [{ id, name, description, ... }, ...]
```

### 5. Find all skill matrices using a sub-topic
```javascript
// MongoDB query
SkillMatrix.find({
  subTopics: { contains: "linear-equations" }
})

// Returns all skill matrices that include this sub-topic
```

### 6. Get prerequisite chain
```javascript
GET /api/sub-topics/abc124/prerequisites

// Returns all prerequisite sub-topics recursively
```

## Benefits Summary

| Aspect | Old (Embedded) | New (Normalized) |
|--------|----------------|------------------|
| **Reusability** | None | Full |
| **Consistency** | Manual | Automatic |
| **Updates** | Multiple places | Single place |
| **Queries** | Limited | Rich |
| **Payload Size** | Large | Small |
| **Relationships** | Hard | Easy |
| **Analytics** | Difficult | Simple |
| **Maintainability** | Low | High |
| **Cross-Topic Sharing** | Not possible | Via SkillMatrix |

**Note:** SubTopics are standalone skills that get associated with Topic+Grade combinations through SkillMatrix entries. A sub-topic like "Linear Equations" can appear in multiple SkillMatrix entries across different topics or grades, providing maximum flexibility and reusability.

## Performance Considerations

### Database Queries

**Old Approach:**
- 1 query to get skill matrix (includes all sub-topic data)

**New Approach:**
- 1 query to get skill matrix (lightweight)
- 1 query to get sub-topics by slugs (batch fetch)

**Total:** 2 queries, but:
- Sub-topics can be cached (they rarely change)
- Smaller initial payload
- Faster skill matrix queries
- Better indexing opportunities

### Caching Strategy

```javascript
// Cache sub-topics aggressively
const cacheKey = `subtopic:${slug}`;
let subTopic = await Cache.get(cacheKey);

if (!subTopic) {
  subTopic = await SubTopic.findOne({ slug });
  await Cache.set(cacheKey, subTopic, 3600); // 1 hour
}
```

### Batch Operations

```javascript
// Efficient bulk fetch
POST /api/sub-topics/by-slugs
{ slugs: ["slug1", "slug2", "slug3", ...] }

// Single query with IN clause
SELECT * FROM sub_topics WHERE slug IN (...)
```

## Migration Path

```
Phase 1: Create SubTopic Model
   ↓
Phase 2: Dual-Write (both formats)
   ↓
Phase 3: Data Migration Script
   ↓
Phase 4: Update Frontend
   ↓
Phase 5: Remove Legacy Support
   ↓
Complete! ✅
```

See [SubTopic-Migration-Guide.md](./SubTopic-Migration-Guide.md) for detailed migration instructions.

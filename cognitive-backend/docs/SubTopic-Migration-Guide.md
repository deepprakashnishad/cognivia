# Sub-Topic Model Migration Guide

## Overview

This document describes the refactoring of sub-topics from embedded objects in SkillMatrix to a separate, normalized SubTopic model.

## Changes

### 1. **New SubTopic Model** (`api/models/SubTopic.js`)

Sub-topics are now first-class entities with:
- **Unique ID and slug** for identification
- **Normalization**: Reusable across multiple skill matrices
- **Rich metadata**: Keywords, prerequisites, learning outcomes, resources
- **Independent lifecycle**: Can be created, updated, deleted separately
- **SkillMatrix association**: Sub-topics don't belong directly to topics; they're associated via SkillMatrix.subTopics arrays

### 2. **Updated SkillMatrix Model** (`api/models/SkillMatrix.js`)

The `subTopics` field has changed:

**OLD FORMAT** (Embedded objects):
```json
{
  "subTopics": [
    {
      "name": "Linear Equations",
      "description": "Solving linear equations with one variable",
      "complexity": "basic",
      "keywords": ["linear", "equation", "variable"]
    }
  ]
}
```

**NEW FORMAT** (Array of slugs):
```json
{
  "subTopics": [
    "linear-equations",
    "quadratic-equations-introduction",
    "word-problems-linear-equations"
  ]
}
```

### 3. **New SubTopicController** (`api/controllers/SubTopicController.js`)

Full CRUD API for managing sub-topics independently.

## API Routes

Add these routes to `config/routes.js`:

```javascript
// ===== SUB-TOPIC ROUTES =====
// List and search
'GET /api/sub-topics': { controller: 'SubTopicController', action: 'list', policies: ['optionalAuth'] },
'GET /api/topics/:topicId/sub-topics': { controller: 'SubTopicController', action: 'getByTopic', policies: ['optionalAuth'] },
'POST /api/sub-topics/by-slugs': { controller: 'SubTopicController', action: 'getBySlugs', policies: ['optionalAuth'] },

// Single sub-topic operations
'GET /api/sub-topics/:idOrSlug': { controller: 'SubTopicController', action: 'findOne', policies: ['optionalAuth'] },
'GET /api/sub-topics/:id/prerequisites': { controller: 'SubTopicController', action: 'getPrerequisites', policies: ['optionalAuth'] },

// Admin operations (require authentication)
'POST /api/sub-topics': { controller: 'SubTopicController', action: 'create', policies: ['isAuthenticated'] },
'PUT /api/sub-topics/:id': { controller: 'SubTopicController', action: 'update', policies: ['isAuthenticated'] },
'DELETE /api/sub-topics/:id': { controller: 'SubTopicController', action: 'delete', policies: ['isAuthenticated'] },
```

## Migration Strategy

### Phase 1: Create SubTopic Model (No Breaking Changes)

1. Deploy new SubTopic model
2. Deploy SubTopicController and routes
3. SkillMatrix still stores embedded objects (backwards compatible)

### Phase 2: Dual-Write Pattern

Update SkillMatrix controller to:
1. When creating/updating skill matrix with embedded sub-topics:
   - Extract sub-topic objects
   - Create/update SubTopic records
   - Store both: embedded objects (old) AND slugs (new)
2. When reading skill matrix:
   - Return both formats for compatibility

**Example implementation:**

```javascript
// In TopicController.createSkillMatrix
const subTopicSlugs = [];

// Create SubTopic records from embedded objects
if (subTopics && Array.isArray(subTopics)) {
  for (const subTopicData of subTopics) {
    if (typeof subTopicData === 'object') {
      // Old format (embedded object)
      const subTopic = await SubTopic.findOrCreate(
        { name: subTopicData.name },
        {
          name: subTopicData.name,
          description: subTopicData.description,
          complexity: subTopicData.complexity || 'basic',
          keywords: subTopicData.keywords || [],
          // ... other fields
        }
      );
      subTopicSlugs.push(subTopic.slug);
    } else if (typeof subTopicData === 'string') {
      // New format (slug)
      subTopicSlugs.push(subTopicData);
    }
  }
}

// Store in SkillMatrix
await SkillMatrix.create({
  // ... other fields
  subTopics: subTopicSlugs, // New format
  subTopicsLegacy: subTopics, // Old format (temporary)
});
```

### Phase 3: Data Migration Script

Create a one-time migration script to extract all embedded sub-topics:

```javascript
// scripts/migrate-subtopics.js
module.exports = {
  friendlyName: 'Migrate sub-topics',
  description: 'Extract embedded sub-topics from skill matrices into SubTopic model',

  fn: async function() {
    const skillMatrices = await SkillMatrix.find({ isActive: true });
    
    for (const sm of skillMatrices) {
      const subTopicSlugs = [];
      
      if (sm.subTopics && Array.isArray(sm.subTopics)) {
        for (const subTopicData of sm.subTopics) {
          if (typeof subTopicData === 'object') {
            // Create SubTopic record
            const subTopic = await SubTopic.findOrCreate(
              { name: subTopicData.name },
              {
                name: subTopicData.name,
                description: subTopicData.description || '',
                complexity: subTopicData.complexity || 'basic',
                keywords: subTopicData.keywords || [],
                prerequisites: subTopicData.prerequisite ? [subTopicData.prerequisite] : [],
              }
            );
            
            subTopicSlugs.push(subTopic.slug);
            sails.log.info(`Created/found SubTopic: ${subTopic.slug}`);
          } else if (typeof subTopicData === 'string') {
            // Already a slug
            subTopicSlugs.push(subTopicData);
          }
        }
      }
      
      // Update SkillMatrix with slugs
      if (subTopicSlugs.length > 0) {
        await SkillMatrix.updateOne({ id: sm.id }).set({
          subTopics: subTopicSlugs,
        });
        sails.log.info(`Updated SkillMatrix ${sm.id} with ${subTopicSlugs.length} sub-topic slugs`);
      }
    }
    
    sails.log.info('Migration complete!');
  }
};
```

Run with: `sails run migrate-subtopics`

### Phase 4: Update Frontend

Update frontend services to work with new format:

```typescript
// services/subTopicService.ts
export interface SubTopic {
  id: string;
  slug: string;
  name: string;
  description: string;
  complexity: 'basic' | 'intermediate' | 'advanced';
  keywords: string[];
  prerequisites: string[]; // Array of slugs
  estimatedHours: number;
  learningOutcomes: string[];
  examples: string[];
  commonMisconceptions: string[];
  resources: string[];
  isActive: boolean;
  displayOrder: number;
  metadata: Record<string, any>;
}

export const fetchSubTopicsByTopic = async (topicId: string): Promise<SubTopic[]> => {
  const response = await api.get(`/api/topics/${topicId}/sub-topics`);
  return response.data.subTopics;
};

export const fetchSubTopicsBySlugs = async (slugs: string[]): Promise<SubTopic[]> => {
  const response = await api.post('/api/sub-topics/by-slugs', { slugs });
  return response.data.subTopics;
};

// ... other CRUD methods
```

### Phase 5: Update SkillMatrixModal Component

```typescript
// When loading skill matrix:
const [subTopics, setSubTopics] = useState<SubTopic[]>([]);

useEffect(() => {
  if (skillMatrix?.subTopics?.length > 0) {
    // Fetch full sub-topic details from slugs
    fetchSubTopicsBySlugs(skillMatrix.subTopics).then(setSubTopics);
  }
}, [skillMatrix]);

// When saving:
const subTopicSlugs = selectedSubTopics.map(st => st.slug);
await updateSkillMatrix(topicId, grade, {
  subTopics: subTopicSlugs,
  // ... other fields
});
```

### Phase 6: Remove Legacy Support

After all data is migrated and frontend updated:
1. Remove dual-write logic
2. Remove `subTopicsLegacy` field from SkillMatrix
3. Update API documentation

## Benefits

### 1. **Reusability**
Sub-topics can be shared across multiple skill matrices:
- "Linear Equations" appears in Grade 6, 7, 8 with same definition
- Changes to sub-topic propagate everywhere

### 2. **Better Data Management**
- Centralized sub-topic definitions
- Easier to maintain consistency
- Bulk operations on sub-topics
- Better search and filtering

### 3. **Cleaner Relationships**
- Clear parent-child relationship (Topic → SubTopic)
- Prerequisites handled properly with slugs
- No data duplication

### 4. **Improved Queries**
```javascript
// Find all sub-topics with basic complexity
const subTopics = await SubTopic.find({
  complexity: 'basic',
  isActive: true
});

// Find all skill matrices using a specific sub-topic
const skillMatrices = await SkillMatrix.find({
  subTopics: { contains: 'linear-equations' },
});
```

### 5. **Analytics**
- Track which sub-topics are most used
- Identify gaps in curriculum coverage
- Generate prerequisite trees

## Example Workflow

### Creating a Skill Matrix (New Way)

1. **Admin creates sub-topics for a topic:**
```javascript
POST /api/sub-topics
{
  "name": "Linear Equations",
  "description": "Solving equations with one variable",
  "complexity": "basic",
  "keywords": ["linear", "equation", "algebra"]
}
// Returns: { slug: "linear-equations", ... }
```

2. **Admin adds sub-topic slugs to skill matrix:**
```javascript
POST /api/topics/:id/skills
{
  "grade": "GRADE_8",
  "gradeOrder": 8,
  "stage": "SCHOOL",
  "subTopics": [
    "linear-equations",
    "word-problems-linear-equations",
    "quadratic-equations-introduction"
  ]
}

// The SkillMatrix now links this topic+grade combination to these sub-topics
```

3. **Frontend fetches skill matrix with full sub-topic details:**
```javascript
// 1. Fetch skill matrix
GET /api/topics/:id/skills
// Returns: { subTopics: ["linear-equations", ...] }

// 2. Fetch full sub-topic details
POST /api/sub-topics/by-slugs
{ slugs: ["linear-equations", "word-problems-linear-equations"] }
// Returns: [{ id, name, description, complexity, ... }, ...]
```

## Backward Compatibility

The system supports gradual migration:
- Old skill matrices with embedded objects continue to work
- New skill matrices use slug references
- Frontend can handle both formats
- Migration happens in background without downtime

## Testing

### Unit Tests
```javascript
// Test SubTopic creation
describe('SubTopic Model', () => {
  it('should auto-generate slug from name', async () => {
    const subTopic = await SubTopic.create({
      topicId: '...',
      name: 'Linear Equations',
      description: 'Test',
      complexity: 'basic',
    }).fetch();
    
    expect(subTopic.slug).toBe('linear-equations');
  });
});
```

### Integration Tests
```javascript
// Test SkillMatrix with SubTopic references
describe('SkillMatrix with SubTopics', () => {
  it('should fetch sub-topics by slugs', async () => {
    const skillMatrix = await SkillMatrix.findOne({ id: '...' });
    const subTopics = await SubTopic.find({
      slug: { in: skillMatrix.subTopics }
    });
    
    expect(subTopics.length).toBe(skillMatrix.subTopics.length);
  });
});
```

## Rollback Plan

If issues occur during migration:
1. Keep `subTopicsLegacy` field populated
2. Frontend can fall back to embedded objects
3. Toggle feature flag to use old/new format
4. No data loss - both formats stored during transition

## Timeline

- **Week 1**: Deploy SubTopic model and controller (no changes to existing functionality)
- **Week 2**: Implement dual-write pattern in SkillMatrix controller
- **Week 3**: Run data migration script, monitor for issues
- **Week 4**: Update frontend to use new API
- **Week 5**: Remove legacy support after verification

## Support

For questions or issues during migration:
- Check logs: `sails.log` will show migration progress
- Rollback: Set feature flag `USE_LEGACY_SUBTOPICS=true`
- Contact: Backend team for assistance

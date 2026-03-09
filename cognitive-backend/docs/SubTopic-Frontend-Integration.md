# SubTopic Frontend Integration Guide

## Overview
This guide explains how to integrate the new normalized SubTopic architecture into the frontend, specifically updating the SkillMatrixModal component.

## Key Changes

### Before (Embedded Objects)
```typescript
// Old SkillMatrix structure
{
  grade: "GRADE_8",
  subTopics: [
    {
      name: "Linear Equations",
      description: "Basic linear equations",
      complexity: "basic",
      keywords: ["equation", "linear"]
    }
  ]
}
```

### After (Slug References)
```typescript
// New SkillMatrix structure
{
  grade: "GRADE_8",
  subTopics: ["linear-equations", "quadratic-functions"]
}

// Sub-topics are fetched separately
const subTopicDetails = await fetchSubTopicsBySlugs(skillMatrix.subTopics);
```

## SkillMatrixModal Updates

### 1. Import SubTopic Service
```typescript
import {
  fetchSubTopicsByTopic,
  fetchSubTopicsBySlugs,
  createSubTopic,
  type SubTopic
} from '../../services/subTopicService';
```

### 2. Update Component State
```typescript
interface SkillMatrixModalState {
  // ... existing fields
  
  // NEW: Store full SubTopic objects separately from the slugs
  availableSubTopics: SubTopic[];  // All sub-topics for this topic
  selectedSubTopics: SubTopic[];   // Currently selected sub-topics
  
  // OLD: Remove this
  // subTopics: { name: string; description: string; ... }[];
}
```

### 3. Load Available SubTopics on Modal Open
```typescript
useEffect(() => {
  if (isOpen && topic?.id) {
    loadAvailableSubTopics();
  }
}, [isOpen, topic?.id]);

const loadAvailableSubTopics = async () => {
  try {
    const subTopics = await fetchSubTopicsByTopic(topic.id, true); // Only active ones
    setAvailableSubTopics(subTopics);
    
    // If editing, load selected sub-topics from slugs
    if (mode === 'edit' && skillMatrix?.subTopics?.length > 0) {
      const selected = await fetchSubTopicsBySlugs(skillMatrix.subTopics);
      setSelectedSubTopics(selected);
    }
  } catch (error) {
    console.error('Failed to load sub-topics:', error);
    showToast('Failed to load sub-topics', 'error');
  }
};
```

### 4. SubTopic Selection Component
```typescript
const SubTopicSelector = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Filter available sub-topics (exclude already selected)
  const filteredSubTopics = availableSubTopics.filter(st => 
    !selectedSubTopics.find(s => s.slug === st.slug) &&
    (searchQuery === '' || 
     st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
     st.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase())))
  );
  
  const handleSelectSubTopic = (subTopic: SubTopic) => {
    setSelectedSubTopics([...selectedSubTopics, subTopic]);
  };
  
  const handleRemoveSubTopic = (slug: string) => {
    setSelectedSubTopics(selectedSubTopics.filter(st => st.slug !== slug));
  };
  
  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Search sub-topics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 px-3 py-2 border rounded"
        />
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          Create New
        </button>
      </div>
      
      {/* Selected Sub-Topics */}
      <div>
        <h4 className="font-medium mb-2">Selected Sub-Topics ({selectedSubTopics.length})</h4>
        <div className="space-y-2">
          {selectedSubTopics.map(st => (
            <div key={st.slug} className="flex items-center justify-between bg-blue-50 p-3 rounded">
              <div>
                <p className="font-medium">{st.name}</p>
                <p className="text-sm text-gray-600">{st.description}</p>
                <div className="flex gap-2 mt-1">
                  <span className={`text-xs px-2 py-1 rounded ${getComplexityColor(st.complexity)}`}>
                    {st.complexity}
                  </span>
                  {st.prerequisites.length > 0 && (
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                      {st.prerequisites.length} prerequisites
                    </span>
                  )}
                </div>
              </div>
              {mode !== 'view' && (
                <button
                  onClick={() => handleRemoveSubTopic(st.slug)}
                  className="text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Available Sub-Topics */}
      {searchQuery && filteredSubTopics.length > 0 && (
        <div>
          <h4 className="font-medium mb-2">Available Sub-Topics</h4>
          <div className="max-h-60 overflow-y-auto space-y-1">
            {filteredSubTopics.map(st => (
              <button
                key={st.slug}
                onClick={() => handleSelectSubTopic(st)}
                className="w-full text-left p-2 hover:bg-gray-100 rounded"
              >
                <p className="font-medium">{st.name}</p>
                <p className="text-sm text-gray-600">{st.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* Create New SubTopic Form */}
      {showCreateForm && (
        <CreateSubTopicForm
          topicId={topic.id}
          onCreated={(newSubTopic) => {
            setAvailableSubTopics([...availableSubTopics, newSubTopic]);
            setSelectedSubTopics([...selectedSubTopics, newSubTopic]);
            setShowCreateForm(false);
          }}
          onCancel={() => setShowCreateForm(false)}
        />
      )}
    </div>
  );
};
```

### 5. Create SubTopic Form Component
```typescript
interface CreateSubTopicFormProps {
  topicId: string;
  onCreated: (subTopic: SubTopic) => void;
  onCancel: () => void;
}

const CreateSubTopicForm: React.FC<CreateSubTopicFormProps> = ({
  topicId,
  onCreated,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    complexity: 'basic' as 'basic' | 'intermediate' | 'advanced',
    keywords: [] as string[],

    estimatedHours: 1
  });
  const [keywordInput, setKeywordInput] = useState('');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const newSubTopic = await createSubTopic({
        ...formData
      });
      
      showToast('Sub-topic created successfully', 'success');
      onCreated(newSubTopic);
    } catch (error) {
      console.error('Failed to create sub-topic:', error);
      showToast('Failed to create sub-topic', 'error');
    }
  };
  
  const handleAddKeyword = () => {
    if (keywordInput.trim() && !formData.keywords.includes(keywordInput.trim())) {
      setFormData({
        ...formData,
        keywords: [...formData.keywords, keywordInput.trim()]
      });
      setKeywordInput('');
    }
  };
  
  return (
    <div className="bg-white border-2 border-green-500 rounded-lg p-4">
      <h4 className="font-bold text-lg mb-4">Create New Sub-Topic</h4>
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Name *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        
        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-1">Description *</label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        
        {/* Complexity */}
        <div>
          <label className="block text-sm font-medium mb-1">Complexity</label>
          <select
            value={formData.complexity}
            onChange={(e) => setFormData({ ...formData, complexity: e.target.value as any })}
            className="w-full px-3 py-2 border rounded"
          >
            <option value="basic">Basic</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        
        {/* Keywords */}
        <div>
          <label className="block text-sm font-medium mb-1">Keywords</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
              className="flex-1 px-3 py-2 border rounded"
              placeholder="Type and press Enter"
            />
            <button
              type="button"
              onClick={handleAddKeyword}
              className="px-3 py-2 bg-gray-200 rounded"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.keywords.map((keyword, idx) => (
              <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">
                {keyword}
                <button
                  type="button"
                  onClick={() => setFormData({
                    ...formData,
                    keywords: formData.keywords.filter((_, i) => i !== idx)
                  })}
                  className="ml-1 text-blue-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
        
        {/* Estimated Hours */}
        <div>
          <label className="block text-sm font-medium mb-1">Estimated Hours</label>
          <input
            type="number"
            min="0.5"
            step="0.5"
            value={formData.estimatedHours}
            onChange={(e) => setFormData({ ...formData, estimatedHours: parseFloat(e.target.value) })}
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        
        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Create Sub-Topic
          </button>
        </div>
      </form>
    </div>
  );
};
```

### 6. Update Save Handler
```typescript
const handleSave = async () => {
  try {
    // Extract only slugs for the API
    const subTopicSlugs = selectedSubTopics.map(st => st.slug);
    
    const skillMatrixData = {
      topicId: topic.id,
      grade: formData.grade,
      gradeOrder: formData.gradeOrder,
      stage: formData.stage,
      board: formData.board,
      subTopics: subTopicSlugs,  // <-- Only slugs, not full objects!
      isActive: formData.isActive
    };
    
    if (mode === 'create') {
      await createSkillMatrix(skillMatrixData);
      showToast('Skill matrix created successfully', 'success');
    } else if (mode === 'edit') {
      await updateSkillMatrix(skillMatrix.id, skillMatrixData);
      showToast('Skill matrix updated successfully', 'success');
    }
    
    onSave();
    onClose();
  } catch (error) {
    console.error('Failed to save skill matrix:', error);
    showToast('Failed to save skill matrix', 'error');
  }
};
```

## Topics.tsx Updates

### Display SubTopic Names
```typescript
// In the skill matrix table, you need to fetch and display sub-topic names
const [subTopicCache, setSubTopicCache] = useState<Map<string, SubTopic>>(new Map());

// When skill matrices are loaded
useEffect(() => {
  if (selectedTopic?.skillMatrices?.length > 0) {
    loadSubTopicsForSkillMatrices();
  }
}, [selectedTopic?.skillMatrices]);

const loadSubTopicsForSkillMatrices = async () => {
  try {
    // Collect all unique sub-topic slugs
    const allSlugs = new Set<string>();
    selectedTopic.skillMatrices.forEach(sm => {
      sm.subTopics?.forEach(slug => allSlugs.add(slug));
    });
    
    if (allSlugs.size > 0) {
      const subTopics = await fetchSubTopicsBySlugs(Array.from(allSlugs));
      const cache = new Map(subTopics.map(st => [st.slug, st]));
      setSubTopicCache(cache);
    }
  } catch (error) {
    console.error('Failed to load sub-topics:', error);
  }
};

// In the table cell
<td className="px-4 py-2">
  {skillMatrix.subTopics?.length > 0 ? (
    <div className="flex flex-wrap gap-1">
      {skillMatrix.subTopics.slice(0, 3).map(slug => {
        const subTopic = subTopicCache.get(slug);
        return subTopic ? (
          <span key={slug} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
            {subTopic.name}
          </span>
        ) : (
          <span key={slug} className="px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded">
            {slug}
          </span>
        );
      })}
      {skillMatrix.subTopics.length > 3 && (
        <span className="px-2 py-1 text-xs bg-gray-200 rounded">
          +{skillMatrix.subTopics.length - 3} more
        </span>
      )}
    </div>
  ) : (
    <span className="text-gray-400">No sub-topics</span>
  )}
</td>
```

## Benefits of This Approach

### 1. Data Reusability
- Sub-topics can be shared across multiple grade levels
- No duplication of sub-topic data

### 2. Consistency
- Single source of truth for sub-topic information
- Updates to sub-topic affect all skill matrices using it

### 3. Better UX
- Search and select from existing sub-topics
- Create new sub-topics on the fly
- Visual display of complexity and prerequisites

### 4. Performance
- Bulk fetch with `getBySlugs` endpoint
- Client-side caching of sub-topic data
- Only load full details when needed

### 5. Maintainability
- Clear separation between SkillMatrix and SubTopic
- Easier to add new sub-topic fields
- Simpler data migration

## Migration Strategy

### Phase 1: Update Backend (✅ Complete)
- SubTopic model created
- SubTopicController created
- Routes documented

### Phase 2: Update Frontend Services (✅ Complete)
- subTopicService.ts created with all API methods
- TypeScript interfaces defined

### Phase 3: Update UI Components (⏳ Next)
1. Update SkillMatrixModal to use SubTopicSelector
2. Add CreateSubTopicForm component
3. Update Topics.tsx to display sub-topic names from cache
4. Test create/edit/view flows

### Phase 4: Data Migration
1. Run migration script to normalize existing data
2. Verify data integrity
3. Monitor for issues

### Phase 5: Cleanup
1. Remove legacy embedded sub-topic support
2. Update documentation
3. Add unit tests for new components

## Testing Checklist

- [ ] Create new sub-topic inline while creating skill matrix
- [ ] Select existing sub-topics when creating skill matrix
- [ ] Edit skill matrix and add/remove sub-topics
- [ ] View skill matrix with proper sub-topic names displayed
- [ ] Search for sub-topics by name/keywords
- [ ] Display complexity badges and prerequisite counts
- [ ] Handle loading states gracefully
- [ ] Handle errors (network, validation)
- [ ] Verify only slugs are sent to backend
- [ ] Verify full sub-topic details are fetched when needed
- [ ] Check performance with 50+ sub-topics
- [ ] Test with skill matrix having 10+ sub-topics

## Common Pitfalls to Avoid

1. **DON'T** send full SubTopic objects in skill matrix create/update
   - ✅ Send: `{ subTopics: ["slug1", "slug2"] }`
   - ❌ Send: `{ subTopics: [{ name: "...", description: "..." }] }`

2. **DON'T** forget to fetch sub-topic details when displaying skill matrices
   - Always call `fetchSubTopicsBySlugs()` to get full details

3. **DON'T** fetch sub-topics one by one
   - ✅ Use: `fetchSubTopicsBySlugs(allSlugs)`
   - ❌ Use: `Promise.all(slugs.map(slug => fetchSubTopicById(slug)))`

4. **DON'T** forget to handle deleted/inactive sub-topics
   - Display slug if sub-topic not found in cache
   - Show "(inactive)" indicator for isActive: false

5. **DON'T** create duplicate sub-topics
   - Always search existing sub-topics first
   - Provide clear UI for selecting vs creating

## Next Steps

1. **Implement Phase 3**: Update SkillMatrixModal component
2. **Test thoroughly**: Follow testing checklist
3. **Add routes**: Copy routes from SubTopic-Routes.js to config/routes.js
4. **Run migration**: Execute data migration script
5. **Monitor**: Watch for errors in production

---

**Status**: Backend complete, Frontend service complete, UI integration pending
**Last Updated**: 2025

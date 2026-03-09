# SubTopic Selector Modal - Usage Guide

## Overview

The `SubTopicSelectorModal` is a reusable modal component that allows users to search, filter, and select sub-topics. It includes OK and Cancel buttons, emitting the selected sub-topics when confirmed.

## Components Architecture

### 1. **SubTopicList** (Reusable Core Component)
**Location**: `src/components/admin/SubTopicList.tsx`

A flexible list component that can operate in two modes:
- **Management Mode**: Shows edit/delete actions for admin management
- **Selection Mode**: Shows checkboxes for multi-select functionality

**Features**:
- Search by name, description, or keywords
- Filter by complexity level (Basic/Intermediate/Advanced/Expert)
- Toggle to show/hide inactive sub-topics
- Sortable columns (Name, Complexity, Display Order)
- Selection tracking with Select All/Deselect All
- Statistics display (management mode only)

### 2. **SubTopicSelectorModal** (Selection Interface)
**Location**: `src/components/admin/SubTopicSelectorModal.tsx`

A modal wrapper around SubTopicList for selection workflows.

**Features**:
- Modal overlay with backdrop
- OK and Cancel buttons
- Selection count display
- Initial selection support
- Single or multi-select modes
- Customizable title and button text

### 3. **SubTopicManagement** (Management Page)
**Location**: `src/pages/Admin/SubTopicManagement.tsx`

Admin page that uses SubTopicList in management mode for CRUD operations.

## Usage Examples

### Basic Usage

```typescript
import React, { useState } from 'react';
import { SubTopicSelectorModal } from './components/admin';
import type { SubTopic } from './types/subtopic.types';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSubTopics, setSelectedSubTopics] = useState<SubTopic[]>([]);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>
        Select Sub-Topics
      </button>

      <SubTopicSelectorModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={(subTopics) => {
          setSelectedSubTopics(subTopics);
          console.log('Selected:', subTopics);
        }}
        initialSelection={selectedSubTopics}
      />
    </>
  );
}
```

### With Custom Configuration

```typescript
<SubTopicSelectorModal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  onConfirm={(subTopics) => handleSelection(subTopics)}
  initialSelection={[]}
  title="Choose Prerequisites"
  confirmButtonText="Add Prerequisites"
  multiSelect={true}
/>
```

### Single Selection Mode

```typescript
<SubTopicSelectorModal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  onConfirm={(subTopics) => {
    // subTopics array will contain only one item
    const selected = subTopics[0];
    console.log('Selected:', selected);
  }}
  multiSelect={false}  // Only allow one selection
  title="Select a Sub-Topic"
  confirmButtonText="Choose"
/>
```

## Props Reference

### SubTopicSelectorModal Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `isOpen` | `boolean` | ✅ | - | Controls modal visibility |
| `onClose` | `() => void` | ✅ | - | Called when Cancel clicked or modal closed |
| `onConfirm` | `(subTopics: SubTopic[]) => void` | ✅ | - | Called when OK clicked with selected sub-topics |
| `initialSelection` | `SubTopic[]` | ❌ | `[]` | Pre-selected sub-topics when modal opens |
| `title` | `string` | ❌ | `'Select Sub-Topics'` | Modal header title |
| `confirmButtonText` | `string` | ❌ | `'OK'` | Text for confirm button |
| `multiSelect` | `boolean` | ❌ | `true` | Enable/disable multi-selection |

### SubTopicList Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `mode` | `'management' \| 'selection'` | ✅ | - | Display mode |
| `selectedSubTopics` | `SubTopic[]` | ❌ | `[]` | Selected items (selection mode) |
| `onSelectionChange` | `(subTopics: SubTopic[]) => void` | ❌ | - | Selection change callback |
| `onView` | `(subTopic: SubTopic) => void` | ❌ | - | View button callback (management mode) |
| `onEdit` | `(subTopic: SubTopic) => void` | ❌ | - | Edit button callback (management mode) |
| `onDelete` | `(subTopic: SubTopic) => void` | ❌ | - | Delete button callback (management mode) |

## Real-World Use Cases

### 1. Skill Matrix Sub-Topic Selection
When creating or editing a skill matrix entry, select which sub-topics belong to a topic at a specific grade level.

```typescript
const [skillMatrixSubTopics, setSkillMatrixSubTopics] = useState<SubTopic[]>([]);

<SubTopicSelectorModal
  isOpen={showSelector}
  onClose={() => setShowSelector(false)}
  onConfirm={(subTopics) => {
    setSkillMatrixSubTopics(subTopics);
    // Save to skill matrix
  }}
  initialSelection={skillMatrixSubTopics}
  title="Select Sub-Topics for Grade 5 Mathematics"
  multiSelect={true}
/>
```

### 2. Learning Path Builder
Add sub-topics to a custom learning path.

```typescript
const addToLearningPath = () => {
  setShowSelector(true);
};

<SubTopicSelectorModal
  isOpen={showSelector}
  onClose={() => setShowSelector(false)}
  onConfirm={(subTopics) => {
    // Add to learning path
    subTopics.forEach(st => addSubTopicToPath(st));
  }}
  title="Add Sub-Topics to Learning Path"
  confirmButtonText="Add to Path"
/>
```

### 3. Prerequisite Selection
Select prerequisite sub-topics for a new sub-topic.

```typescript
<SubTopicSelectorModal
  isOpen={selectingPrerequisites}
  onClose={() => setSelectingPrerequisites(false)}
  onConfirm={(subTopics) => {
    const prerequisiteSlugs = subTopics.map(st => st.slug);
    setFormData({ ...formData, prerequisites: prerequisiteSlugs });
  }}
  title="Select Prerequisites"
  confirmButtonText="Set Prerequisites"
/>
```

### 4. Student Profile - Topic Interests
Allow students to select topics they're interested in.

```typescript
<SubTopicSelectorModal
  isOpen={selectingInterests}
  onClose={() => setSelectingInterests(false)}
  onConfirm={(subTopics) => {
    updateStudentInterests(student.id, subTopics);
  }}
  initialSelection={student.interests}
  title="What topics interest you?"
  confirmButtonText="Save Interests"
/>
```

## Features in Detail

### Search & Filter
- **Text Search**: Searches across name, description, and keywords
- **Complexity Filter**: Filter by basic/intermediate/advanced/expert
- **Active Status**: Toggle to show/hide inactive sub-topics

### Selection Management
- **Checkboxes**: Individual selection per sub-topic
- **Select All**: Select all filtered results
- **Deselect All**: Clear all selections
- **Selection Counter**: Shows count of selected items

### Sorting
Click column headers to sort by:
- **Name**: Alphabetical (A-Z or Z-A)
- **Complexity**: Basic → Expert or reverse
- **Display Order**: Numeric ascending or descending

### Visual Feedback
- **Selected Row Highlight**: Blue background for selected items
- **Complexity Badges**: Color-coded by level
- **Status Indicators**: Active/Inactive badges
- **Keyword Tags**: First 3 keywords displayed

## Integration Pattern

### Step 1: Import Components
```typescript
import { SubTopicSelectorModal } from './components/admin';
import type { SubTopic } from './types/subtopic.types';
```

### Step 2: Add State Management
```typescript
const [isSelectorOpen, setIsSelectorOpen] = useState(false);
const [selectedSubTopics, setSelectedSubTopics] = useState<SubTopic[]>([]);
```

### Step 3: Trigger Modal
```typescript
<button onClick={() => setIsSelectorOpen(true)}>
  Select Sub-Topics
</button>
```

### Step 4: Handle Selection
```typescript
<SubTopicSelectorModal
  isOpen={isSelectorOpen}
  onClose={() => setIsSelectorOpen(false)}
  onConfirm={(subTopics) => {
    setSelectedSubTopics(subTopics);
    // Process selection...
  }}
  initialSelection={selectedSubTopics}
/>
```

### Step 5: Display Selected Items
```typescript
{selectedSubTopics.map(st => (
  <div key={st.id}>
    <h3>{st.name}</h3>
    <p>{st.description}</p>
  </div>
))}
```

## Advanced Usage

### Custom Filtering After Selection
```typescript
const handleConfirm = (subTopics: SubTopic[]) => {
  // Only accept basic and intermediate level
  const filtered = subTopics.filter(
    st => st.complexity === 'basic' || st.complexity === 'intermediate'
  );
  
  if (filtered.length !== subTopics.length) {
    alert('Only basic and intermediate sub-topics are allowed');
  }
  
  setSelectedSubTopics(filtered);
};
```

### Maximum Selection Limit
```typescript
const MAX_SELECTION = 5;

const handleConfirm = (subTopics: SubTopic[]) => {
  if (subTopics.length > MAX_SELECTION) {
    alert(`You can only select up to ${MAX_SELECTION} sub-topics`);
    return;
  }
  setSelectedSubTopics(subTopics);
};
```

### Exclude Already Selected Items
```typescript
const [alreadyIn Path, setAlreadyInPath] = useState<SubTopic[]>([]);

// Filter out items already in the path
const availableSubTopics = allSubTopics.filter(
  st => !alreadyInPath.some(p => p.id === st.id)
);
```

## Styling & Theming

The components use Tailwind CSS classes. Key color schemes:
- **Blue**: Primary actions, selected items
- **Green**: Basic complexity, active status
- **Yellow**: Intermediate complexity
- **Orange**: Advanced complexity
- **Red**: Expert complexity, delete actions
- **Gray**: Neutral, inactive items

## Accessibility

- Keyboard navigation supported
- Focus management for modal
- ARIA labels on interactive elements
- Screen reader friendly
- High contrast mode compatible

## Performance Considerations

- **Lazy Loading**: Data fetched on modal open
- **Memoization**: List re-renders only when data changes
- **Refresh Key Pattern**: Efficient list updates using keys
- **Filter Optimization**: Filters applied client-side for speed

## Example: Complete Implementation

See the full working example at:
`src/pages/Admin/SubTopicSelectorExample.tsx`

This file demonstrates:
- Opening/closing the modal
- Handling selection confirmation
- Displaying selected sub-topics
- Removing individual selections
- Complete state management

## Troubleshooting

### Modal not opening
- Ensure `isOpen` prop is set to `true`
- Check for z-index conflicts

### Selection not working
- Verify `onConfirm` callback is properly defined
- Check that `multiSelect` prop matches your use case

### Data not loading
- Ensure backend API is running
- Check network tab for API errors
- Verify `fetchSubTopics` service is working

### Refresh issues
- Use the `key` prop with a counter for forced refresh
- Call state setters in callbacks to trigger re-renders

## Support & Questions

For implementation help or bug reports, refer to:
- Main documentation: `SUBTOPIC_MANAGEMENT_GUIDE.md`
- Component source code with inline comments
- Example implementation: `SubTopicSelectorExample.tsx`

# Admin Learning Path Builder

A drag-and-drop interface for creating and managing learning paths in the Cognivia platform.

## Overview

The Learning Path Builder allows administrators to visually construct learning paths by dragging topics from a searchable library and arranging them in a specific order.

## Features

- **Topic Library**: Searchable list of all available topics
- **Drag & Drop**: Intuitive drag-and-drop interface using @dnd-kit
- **Visual Organization**: Two-panel layout for easy topic management
- **Reordering**: Drag topics within the learning path to change order
- **Duplicate Prevention**: Topics already in path are disabled in library
- **Validation**: Form validation before saving
- **Success Feedback**: Visual confirmation when path is saved

## File Structure

```
src/
├── pages/
│   └── Admin/
│       ├── LearningPathBuilder.tsx   # Main page component
│       └── index.ts                  # Export file
├── components/
│   └── admin/
│       ├── TopicLibraryItem.tsx      # Draggable topic card
│       ├── LearningPathItem.tsx      # Sortable path item
│       └── index.ts                  # Export file
├── services/
│   └── learningPathService.ts        # API calls
└── types/
    └── learningPath.types.ts         # TypeScript interfaces
```

## Usage

### Adding to Router

```tsx
import { LearningPathBuilder } from './pages/Admin';

// In your router configuration:
<Route path="/admin/learning-path/builder" element={<LearningPathBuilder />} />
```

### API Endpoints Required

The component expects these backend endpoints:

- `GET /api/topics` - Fetch all topics
- `POST /api/learning-path/create` - Create new learning path

### Expected API Responses

**GET /api/topics**
```json
{
  "data": [
    {
      "id": "1",
      "name": "Addition Basics",
      "subject": "Mathematics",
      "grade": "3",
      "description": "Learn basic addition"
    }
  ]
}
```

**POST /api/learning-path/create**
```json
{
  "name": "Math Fundamentals",
  "subject": "Mathematics",
  "grade": "3",
  "description": "Basic math concepts",
  "topics": [
    { "topicId": "1", "order": 1 },
    { "topicId": "2", "order": 2 }
  ]
}
```

## Components

### LearningPathBuilder (Page)

Main page component that orchestrates the entire learning path building experience.

**State Management:**
- `topics`: All available topics loaded from API
- `filteredTopics`: Topics filtered by search query
- `learningPathTopics`: Topics currently in the path
- Form fields: name, subject, grade, description

**Key Functions:**
- `loadTopics()`: Fetches topics from API
- `handleDragEnd()`: Handles drag-drop logic
- `handleRemoveTopic()`: Removes topic from path
- `handleSavePath()`: Validates and saves the path

### TopicLibraryItem (Component)

Draggable topic card displayed in the left panel.

**Props:**
- `topic`: Topic object with id, name, subject, grade
- `isInPath`: Boolean indicating if topic is already in path

**Features:**
- Draggable with visual feedback
- Disabled state when already in path
- Shows topic metadata (subject, grade, description)

### LearningPathItem (Component)

Sortable topic item in the learning path builder.

**Props:**
- `topic`: Topic object
- `index`: Position in the path
- `onRemove`: Callback to remove topic

**Features:**
- Sortable within the path
- Shows position number
- Drag handle for reordering
- Remove button

## Drag & Drop Implementation

Uses **@dnd-kit** library for modern, accessible drag-and-drop:

- `DndContext`: Root context for drag operations
- `useDraggable`: Makes topic library items draggable
- `useSortable`: Makes path items sortable
- `SortableContext`: Container for sortable items
- `DragOverlay`: Shows preview while dragging

## Styling

Built with **Tailwind CSS** for consistent styling:

- Responsive grid layout (2 columns on large screens)
- Smooth transitions and hover effects
- Color-coded badges for subject and grade
- Visual feedback during drag operations
- Accessible focus states

## Dependencies

```json
{
  "@dnd-kit/core": "^6.x",
  "@dnd-kit/sortable": "^8.x",
  "@dnd-kit/utilities": "^3.x"
}
```

## Future Enhancements

- [ ] Edit existing learning paths
- [ ] Delete learning paths
- [ ] Mark topics as optional
- [ ] Add prerequisites between topics
- [ ] Duplicate learning paths
- [ ] Bulk import/export
- [ ] Path templates
- [ ] Version history
- [ ] Collaborative editing

## Troubleshooting

### Topics not loading
- Check API endpoint URL in `services/api.ts`
- Verify authentication token is valid
- Check browser console for network errors

### Drag & Drop not working
- Ensure @dnd-kit packages are installed
- Check for CSS conflicts affecting pointer events
- Verify sensors are properly configured

### Save failing
- Check payload format matches backend expectations
- Verify all required fields are filled
- Check backend validation rules

## Support

For issues or questions, refer to:
- Main documentation in `/documentation`
- API documentation in `/cognitive-backend/docs`
- Frontend guidelines in `/documentation/Frontend-*.md`

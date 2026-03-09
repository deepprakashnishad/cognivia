# Learning Path Builder - Integration Guide

## Quick Start

The Admin Learning Path Builder has been successfully created in the admin folders. Follow these steps to integrate it into your application.

## Files Created

### Pages (`src/pages/Admin/`)
- ✅ `LearningPathBuilder.tsx` - Main page component
- ✅ `index.ts` - Page exports
- ✅ `README.md` - Comprehensive documentation

### Components (`src/components/admin/`)
- ✅ `TopicLibraryItem.tsx` - Draggable topic cards
- ✅ `LearningPathItem.tsx` - Sortable path items
- ✅ `index.ts` - Component exports

### Services (`src/services/`)
- ✅ `learningPathService.ts` - API calls for learning paths

### Types (`src/types/`)
- ✅ `learningPath.types.ts` - TypeScript interfaces

### Dependencies Installed
- ✅ `@dnd-kit/core` - Core drag-and-drop functionality
- ✅ `@dnd-kit/sortable` - Sortable list support
- ✅ `@dnd-kit/utilities` - Utility functions

## Integration Steps

### 1. Add Route to Your Router

Find your router configuration file (likely `src/App.tsx` or a routes file) and add:

```tsx
// Import the component
import { LearningPathBuilder } from './pages/Admin';

// Add to your routes (example with React Router)
<Route path="/admin/learning-path/builder" element={<LearningPathBuilder />} />
```

### 2. Add Navigation Link (Optional)

If you have an admin navigation menu, add a link:

```tsx
<Link to="/admin/learning-path/builder">
  Learning Path Builder
</Link>
```

### 3. Backend Requirements

Ensure your backend has these endpoints:

**GET /api/topics**
```javascript
// Returns array of topics
{
  data: [
    {
      id: "uuid",
      name: "Topic Name",
      subject: "Mathematics",
      grade: "5",
      description: "Optional description"
    }
  ]
}
```

**POST /api/learning-path/create**
```javascript
// Accepts payload:
{
  name: "Learning Path Name",
  subject: "Mathematics",
  grade: "5",
  description: "Optional",
  topics: [
    { topicId: "uuid", order: 1 },
    { topicId: "uuid", order: 2 }
  ]
}

// Returns created learning path
{
  data: {
    id: "uuid",
    name: "Learning Path Name",
    // ...other fields
  }
}
```

### 4. Test the Feature

1. Navigate to `/admin/learning-path/builder`
2. Search for topics in the left panel
3. Drag topics to the right panel
4. Reorder topics as needed
5. Fill in the form (name, subject, grade)
6. Click "Save Learning Path"

## Features

✨ **Search Topics** - Filter topics by name, subject, or grade
✨ **Drag & Drop** - Intuitive drag-and-drop from library to path
✨ **Reorder** - Drag topics within the path to change order
✨ **Duplicate Prevention** - Topics already in path are grayed out
✨ **Visual Feedback** - Clear indicators for drag operations
✨ **Form Validation** - Ensures all required fields are filled
✨ **Success Notification** - Confirmation when path is saved

## Component Architecture

```
LearningPathBuilder (Main Page)
├── Left Panel: Topic Library
│   ├── Search Input
│   └── TopicLibraryItem[] (Draggable)
│
└── Right Panel: Learning Path
    ├── Form Inputs (name, subject, grade, description)
    ├── Drop Zone
    │   └── LearningPathItem[] (Sortable)
    └── Save Button
```

## Styling

- Uses **Tailwind CSS** (already in your project)
- Responsive two-column layout
- Smooth animations and transitions
- Accessible color scheme

## Example Usage in Routes

```tsx
// src/App.tsx or src/routes.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LearningPathBuilder } from './pages/Admin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Other routes */}
        <Route path="/admin/learning-path/builder" element={<LearningPathBuilder />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Troubleshooting

### Issue: Topics not loading
**Solution**: 
- Check that `/api/topics` endpoint is working
- Verify API base URL in `src/constants/config.ts`
- Check browser console for network errors

### Issue: Can't drag topics
**Solution**:
- Ensure @dnd-kit packages are installed: `npm list @dnd-kit/core`
- Clear browser cache
- Check for CSS conflicts with `pointer-events`

### Issue: Save button disabled
**Solution**:
- Fill in all required fields (Name, Subject, Grade)
- Add at least one topic to the path

### Issue: TypeScript errors
**Solution**:
- Run `npm install` to ensure all dependencies are installed
- Check that type definitions are available

## Next Steps

1. **Add Authentication**: Ensure only admins can access this page
2. **Add Permissions**: Check user roles before allowing access
3. **Enhance UI**: Customize colors/styling to match your brand
4. **Add Features**: Consider adding edit/delete functionality
5. **Testing**: Write unit tests for the components

## Support

For detailed documentation, see:
- [src/pages/Admin/README.md](./src/pages/Admin/README.md) - Full component documentation
- Project documentation in `/documentation` folder

## Summary

The Learning Path Builder is now ready to use! It provides a complete, production-ready solution for creating learning paths with an intuitive drag-and-drop interface.

**Created by**: GitHub Copilot
**Date**: March 7, 2026

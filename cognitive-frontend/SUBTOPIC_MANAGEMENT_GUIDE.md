# SubTopic Management Component

## Overview

A comprehensive admin interface for managing sub-topics (learning skills) that can be associated with topics across different grade levels. Located at `/admin/sub-topics`.

## Features

### ✨ Create New Sub-Topics
- Add new learning sub-topics with detailed information
- Define complexity levels (Basic, Intermediate, Advanced, Expert)
- Set prerequisites, learning outcomes, and resources
- Organize with keywords and display order

### ✏️ Edit Existing Sub-Topics
- Update all sub-topic properties
- Modify complexity and metadata
- Toggle active/inactive status
- Manage prerequisites and relationships

### 👁️ View Details
- View comprehensive sub-topic information
- See all associated metadata
- Review learning outcomes and examples
- Check prerequisites and resources

### 🗑️ Soft Delete
- Deactivate sub-topics without data loss
- Maintains data integrity
- Can be reactivated later
- Preserves historical data

## Usage

### Access the Management Page
Navigate to **Admin Panel → Sub-Topics** or visit `/admin/sub-topics`

### Create a Sub-Topic
1. Click "Create Sub-Topic" button
2. Fill in required fields:
   - **Name**: Unique identifier for the sub-topic
   - **Description**: Detailed explanation
   - **Complexity**: Basic/Intermediate/Advanced/Expert
3. Optional fields:
   - **Keywords**: Comma-separated search terms
   - **Prerequisites**: Slugs of prerequisite sub-topics
   - **Learning Outcomes**: One per line
   - **Examples**: One per line
   - **Common Misconceptions**: One per line
   - **Resources**: Links and references, one per line
   - **Estimated Hours**: Time to master
   - **Display Order**: Numeric ordering
4. Click "Create Sub-Topic"

### Edit a Sub-Topic
1. Find the sub-topic in the list
2. Click "Edit" button
3. Modify any fields
4. Toggle **Active** status if needed
5. Click "Save Changes"

### View Sub-Topic Details
1. Find the sub-topic in the list
2. Click "View" button
3. Review all information
4. Click "Close" to return

### Delete (Soft) a Sub-Topic
1. Find the sub-topic in the list
2. Click "Delete" button
3. Confirm the action
4. Sub-topic is marked as inactive (not permanently deleted)

### Filter & Search
- **Search Box**: Search by name, description, or keywords
- **Complexity Filter**: Filter by complexity level
- **Show Inactive**: Toggle to view inactive sub-topics
- **Sorting**: Click column headers to sort (Name, Complexity, Display Order)

## Data Structure

```typescript
interface SubTopic {
  id: string;
  slug: string;                          // Auto-generated from name
  name: string;                          // Display name
  description: string;                   // Detailed description
  complexity: 'basic' | 'intermediate' | 'advanced' | 'expert';
  keywords: string[];                    // Search keywords
  prerequisites: string[];               // Sub-topic slugs
  estimatedHours: number;                // Time to master
  learningOutcomes: string[];            // What students learn
  examples: string[];                    // Example problems
  commonMisconceptions: string[];        // Common mistakes
  resources: string[];                   // Learning resources
  isActive: boolean;                     // Active status
  displayOrder: number;                  // Sort order
  metadata: Record<string, any>;         // Additional data
}
```

## API Endpoints

```
GET    /api/sub-topics              - List all sub-topics
POST   /api/sub-topics              - Create new sub-topic
GET    /api/sub-topics/:id          - Get single sub-topic
PUT    /api/sub-topics/:id          - Update sub-topic
DELETE /api/sub-topics/:id          - Soft delete sub-topic
POST   /api/sub-topics/by-slugs     - Bulk fetch by slugs
GET    /api/topics/:id/sub-topics   - Get sub-topics for a topic
```

## Components

### SubTopicModal
**Location**: `src/components/admin/SubTopicModal.tsx`
- Modal component for create/edit/view operations
- Form validation and error handling
- Array field management (keywords, learning outcomes, etc.)
- Complexity level selector

### SubTopicManagement
**Location**: `src/pages/Admin/SubTopicManagement.tsx`
- Main management page with list view
- Filtering and search functionality
- Sorting capabilities
- Statistics dashboard
- CRUD operation handlers

## Integration

### Type Definitions
**Location**: `src/types/subtopic.types.ts`
- Centralized type definitions
- Prevents circular dependencies
- Shared across services and components

### Service Layer
**Location**: `src/services/subTopicService.ts`
- API communication layer
- Type-safe operations
- Error handling
- Helper functions for data transformation

## Best Practices

1. **Slug Management**: Slugs are auto-generated from names, use them for referencing
2. **Prerequisites**: Use existing sub-topic slugs to create learning paths
3. **Complexity Levels**: Align with your curriculum standards
4. **Keywords**: Add comprehensive keywords for better searchability
5. **Soft Delete**: Always use soft delete to preserve data integrity
6. **Display Order**: Use increments of 10 (10, 20, 30) to allow easy reordering

## Related Features

- **Topics Management**: Associate sub-topics with topics through Skill Matrix
- **Skill Matrix**: Links sub-topics to specific topics and grades
- **Learning Paths**: Sub-topics can be part of structured learning paths

## Technical Notes

- Uses React with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Axios for API calls
- Soft delete implementation preserves data integrity

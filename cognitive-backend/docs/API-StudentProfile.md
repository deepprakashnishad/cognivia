# Student Profile API Documentation

## Overview
API endpoints for managing student profile information. All endpoints require authentication.

## Authentication
All requests must include a valid JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### 1. Get Student Profile

**GET** `/api/student/profile`

Retrieves the authenticated user's student profile.

**Response:**
```json
{
  "message": "Student profile retrieved successfully",
  "student": {
    "id": "uuid",
    "userId": "uuid",
    "fullName": "John Doe",
    "dateOfBirth": "2010-05-15",
    "gender": "male",
    "grade": 8,
    "school": "ABC High School",
    "board": "CBSE",
    "academicYear": "2024-2025",
    "favoriteSubject": "Mathematics",
    "learningPreferences": ["visual", "interactive"],
    "preferredLanguage": "en",
    "guardianContact": {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "phone": "+1234567890",
      "relation": "mother"
    },
    "emergencyContact": {
      "name": "John Sr.",
      "phone": "+1234567890",
      "relation": "father"
    },
    "status": "active",
    "accommodations": ["extra-time"],
    "interests": ["coding", "gaming", "science"],
    "timezone": "Asia/Kolkata",
    "avatarUrl": "https://example.com/avatar.jpg",
    "bio": "I love learning!",
    "enrollmentDate": "2024-01-15T10:30:00.000Z",
    "lastActiveAt": "2024-01-26T14:20:00.000Z",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-26T14:20:00.000Z"
  }
}
```

**Error Responses:**
- `404 Not Found` - Student profile not found
- `401 Unauthorized` - Invalid or missing token

---

### 2. Create Student Profile

**POST** `/api/student/profile`

Creates a new student profile for the authenticated user.

**Request Body:**
```json
{
  "fullName": "John Doe",      // Required
  "grade": 8,                   // Required (1-12)
  "dateOfBirth": "2010-05-15",  // Optional (YYYY-MM-DD)
  "gender": "male",             // Optional (male|female|other|prefer-not-to-say)
  "school": "ABC High School",  // Optional
  "board": "CBSE",              // Optional
  "academicYear": "2024-2025",  // Optional
  "favoriteSubject": "Mathematics", // Optional
  "learningPreferences": ["visual", "interactive"], // Optional
  "preferredLanguage": "en",    // Optional (en|hi|ta|te|bn|mr|gu|kn|ml|pa)
  "guardianContact": {          // Optional
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1234567890",
    "relation": "mother"
  },
  "emergencyContact": {         // Optional
    "name": "John Sr.",
    "phone": "+1234567890",
    "relation": "father"
  },
  "accommodations": ["extra-time"], // Optional
  "interests": ["coding", "gaming"], // Optional
  "timezone": "Asia/Kolkata",   // Optional
  "avatarUrl": "https://example.com/avatar.jpg", // Optional
  "bio": "I love learning!"     // Optional (max 500 chars)
}
```

**Response:**
```json
{
  "message": "Student profile created successfully",
  "student": { ... }
}
```

**Error Responses:**
- `400 Bad Request` - Missing required fields or validation error
- `409 Conflict` - Profile already exists
- `401 Unauthorized` - Invalid or missing token

---

### 3. Update Student Profile

**PUT** `/api/student/profile`

Updates the authenticated user's student profile. All fields are optional.

**Request Body:**
```json
{
  "fullName": "John Doe Updated",
  "grade": 9,
  "school": "New School Name",
  "favoriteSubject": "Physics",
  "learningPreferences": ["visual", "hands-on"],
  "interests": ["robotics", "AI"],
  "avatarUrl": "https://example.com/new-avatar.jpg",
  "bio": "Updated bio"
}
```

**Allowed Update Fields:**
- `fullName` - Student's full name
- `dateOfBirth` - Date of birth (YYYY-MM-DD)
- `gender` - Gender (male|female|other|prefer-not-to-say)
- `grade` - Current grade (1-12)
- `school` - School name
- `board` - Educational board (CBSE, ICSE, etc.)
- `academicYear` - Academic year (e.g., "2024-2025")
- `favoriteSubject` - Favorite subject
- `learningPreferences` - Array of learning preferences
- `preferredLanguage` - Preferred UI language code
- `guardianContact` - Guardian contact object
- `emergencyContact` - Emergency contact object
- `accommodations` - Array of special accommodations
- `interests` - Array of interests/hobbies
- `timezone` - Timezone string
- `avatarUrl` - Profile picture URL
- `bio` - Student bio (max 500 chars)
- `metadata` - Additional custom data

**Response:**
```json
{
  "message": "Student profile updated successfully",
  "student": { ... }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid field values or validation error
- `404 Not Found` - Student profile not found
- `401 Unauthorized` - Invalid or missing token

---

### 4. Update Student Status

**PATCH** `/api/student/profile/status`

Updates the student's account status.

**Request Body:**
```json
{
  "status": "active"  // active|inactive|graduated|transferred
}
```

**Status Options:**
- `active` - Currently enrolled and using platform
- `inactive` - Not currently using platform
- `graduated` - Completed grade 12
- `transferred` - Moved to different institution/platform

**Response:**
```json
{
  "message": "Student status updated successfully",
  "student": { ... }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid status value
- `404 Not Found` - Student profile not found
- `401 Unauthorized` - Invalid or missing token

---

## Field Validation Rules

### Grade
- **Type:** Number
- **Range:** 1-12
- **Required:** Yes (for create)

### Gender
- **Type:** String
- **Values:** `male`, `female`, `other`, `prefer-not-to-say`
- **Required:** No

### Preferred Language
- **Type:** String
- **Values:** `en`, `hi`, `ta`, `te`, `bn`, `mr`, `gu`, `kn`, `ml`, `pa`
- **Default:** `en`

### Guardian Contact
- **Type:** Object
- **Structure:**
  ```json
  {
    "name": "string",
    "email": "valid-email",
    "phone": "string",
    "relation": "string"
  }
  ```

### Bio
- **Type:** String
- **Max Length:** 500 characters

---

## Usage Examples

### Example 1: Create Profile
```bash
curl -X POST https://api.example.com/api/student/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Alice Smith",
    "grade": 10,
    "school": "Springfield High",
    "preferredLanguage": "en"
  }'
```

### Example 2: Update Profile
```bash
curl -X PUT https://api.example.com/api/student/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "grade": 11,
    "favoriteSubject": "Computer Science",
    "interests": ["coding", "AI", "robotics"]
  }'
```

### Example 3: Get Profile
```bash
curl -X GET https://api.example.com/api/student/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Example 4: Update Status
```bash
curl -X PATCH https://api.example.com/api/student/profile/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "inactive"
  }'
```

---

## Notes

1. **Authentication Required:** All endpoints require a valid JWT token
2. **Partial Updates:** PUT endpoint accepts partial updates - only send fields you want to change
3. **Protected Fields:** `userId`, `id`, `enrollmentDate`, `createdAt`, `updatedAt` cannot be manually updated
4. **Last Active:** The `lastActiveAt` field is automatically updated on profile updates
5. **Validation:** All field validations are enforced at the controller level
6. **Guardian Email:** If providing guardian contact, email must be valid format

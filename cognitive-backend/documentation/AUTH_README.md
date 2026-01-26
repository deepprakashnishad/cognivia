# Authentication & Authorization System

## Overview

Minimal user authentication and authorization system for the Cognitive Assessment Platform.

**Constitutional Principles:**
- AppUser model exists ONLY for authentication/authorization
- No personal data, thinking profiles, or assessment data in AppUser model
- Hard separation between authentication (who you are) and authorization (what you can do)
- Services receive `actorContext`, not raw user objects

---

## AppUser Model

### Attributes

| Field | Type | Purpose | Required |
|-------|------|---------|----------|
| `id` | UUID | Unique identifier | ✅ |
| `email` | String | Email address (unique if provided) | ❌ |
| `emailVerified` | Boolean | Email verification status | ✅ |
| `phoneNumber` | String | Phone number in E.164 format (unique if provided) | ❌ |
| `phoneVerified` | Boolean | Phone verification status | ✅ |
| `password` | String (bcrypt) | Hashed password for email auth | ❌ |
| `authMethod` | Enum | Primary auth method: `email`, `phone`, `google`, `facebook` | ✅ |
| `oauthProviderId` | String | OAuth provider ID (format: `provider:id`) | ❌ |
| `role` | Enum | User role: `student`, `educator`, `admin`, `guardian`, `system` | ✅ |
| `status` | Enum | Account status: `active`, `suspended`, `deleted` | ✅ |
| `lastLoginAt` | DateTime | Last successful login | ❌ |

### Roles & Permissions

> **Note:** Role & Permission logic is now centralized in the **Role & Policy Layer**.  
> See [`ROLE_POLICY_LAYER.md`](./ROLE_POLICY_LAYER.md) for complete documentation.

| Role | Permissions |
|------|-------------|
| **student** | Take assessments, practice, view own progress |
| **educator** | View student reports, assign scenarios, manage classes |
| **guardian** | View child's progress (read-only) |
| **admin** | Full system access |
| **system** | System-level operations (background jobs, automated tasks) |

**Authorization Architecture:**
- All role checks MUST go through `PolicyEvaluator` service
- Controllers NEVER check roles directly
- Use semantic methods: `canSubmitAnswer()`, `canViewReport()`, etc.
- Returns structured decisions: `{ allowed: boolean, reason: string }`

---

## Authentication Methods

### 1. Email/Password Authentication

**Signup:**
```http
POST /api/auth/signup/email
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "role": "student"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": { "id": "...", "email": "...", "role": "student" },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "verificationRequired": true
}
```

**Login:**
```http
POST /api/auth/login/email
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

---

### 2. Phone/OTP Authentication

**Signup:**
```http
POST /api/auth/signup/phone
Content-Type: application/json

{
  "phoneNumber": "+1234567890",
  "role": "student"
}
```

**Response:**
```json
{
  "message": "User created successfully. OTP sent to phone.",
  "userId": "...",
  "phoneNumber": "+1234567890",
  "otpSent": true,
  "otp": "123456"  // Only in development
}
```

**Login - Step 1: Request OTP:**
```http
POST /api/auth/login/phone/request-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890"
}
```

**Login - Step 2: Verify OTP:**
```http
POST /api/auth/login/phone/verify-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890",
  "otp": "123456"
}
```

---

### 3. OAuth Authentication (Google, Facebook)

**Signup:**
```http
POST /api/auth/signup/oauth
Content-Type: application/json

{
  "provider": "google",
  "providerId": "google_oauth_user_id",
  "email": "user@gmail.com",
  "role": "student"
}
```

**Login:**
```http
POST /api/auth/login/oauth
Content-Type: application/json

{
  "provider": "google",
  "providerId": "google_oauth_user_id"
}
```

**Note:** In production, OAuth token verification with the provider should be implemented before signup/login.

---

## Authorization

### Policies

#### 1. `isAuthenticated`

Verifies JWT token and attaches `actorContext` to request.

**Usage:**
```javascript
// In routes.js
'GET /api/profile': { action: 'profile/view', policy: 'isAuthenticated' }
```

**What it does:**
- Extracts JWT from `Authorization: Bearer <token>` header
- Verifies token signature
- Fetches user from database
- Checks account status (must be `active`)
- Attaches `req.actorContext` with user identity and permissions
- Attaches `req.user` for controller convenience

**Actor Context Structure:**
```javascript
req.actorContext = {
  userId: "uuid",
  role: "student",
  email: "user@example.com",
  phoneNumber: "+1234567890",
  authMethod: "email",
  permissions: ["assessment:take", "assessment:view_own", ...]
}
```

#### 2. `hasPermission(permission)`

Checks if user has specific permission.

**Usage:**
```javascript
// In routes.js
'POST /api/scenarios': { 
  action: 'scenarios/create', 
  policy: ['isAuthenticated', 'hasPermission:scenario:create'] 
}
```

**Permission Format:**
- Exact: `assessment:take`
- Wildcard: `assessment:*` (matches `assessment:take`, `assessment:view_own`, etc.)

#### 3. `hasRole(...roles)`

Checks if user has specific role(s).

**Usage:**
```javascript
// In routes.js
'GET /api/admin/users': { 
  action: 'admin/list-users', 
  policy: ['isAuthenticated', 'hasRole:admin'] 
}
```

---

## Protected Routes

### Get Current User Profile

```http
GET /api/auth/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "id": "...",
    "email": "user@example.com",
    "role": "student",
    "authMethod": "email",
    "emailVerified": true
  }
}
```

### Logout

```http
POST /api/auth/logout
Authorization: Bearer <token>
```

**Note:** JWT tokens cannot be invalidated server-side without additional infrastructure (token blacklist, Redis). Client should discard the token.

---

## Environment Variables

Add to `.env`:

```bash
# JWT Configuration (REQUIRED)
JWT_SECRET=your_secure_random_string_here
JWT_EXPIRES_IN=7d

# Generate secure JWT_SECRET:
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Installation

```bash
cd cognitive-backend

# Install dependencies
npm install

# The following packages will be installed:
# - bcrypt: Password hashing
# - jsonwebtoken: JWT token generation/verification
# - uuid: UUID generation for user IDs
# - @types/node: TypeScript type definitions
```

---

## Architecture Compliance

✅ **Authentication/Authorization Separation:**
- Authentication verifies identity only
- Authorization checks permissions via policies
- No auth logic in business services

✅ **Actor Context Pattern:**
- Services receive `actorContext` (role + permissions)
- No raw user objects passed to services
- Role-agnostic service design

✅ **Minimal AppUser Model:**
- Auth/authz data only
- No thinking profiles or assessment data
- Separate concerns preserved

✅ **Reusability:**
- Policies are reusable across routes
- Services remain decoupled from auth layer
- No duplicate auth logic

---

## Security Notes

### Production Requirements

1. **JWT_SECRET:** Must be cryptographically secure random string
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **OAuth Verification:** Implement token verification with OAuth providers (Google, Facebook)

3. **Phone OTP:** Integrate SMS service (Twilio, AWS SNS) for production OTP delivery

4. **Email Verification:** Implement email sending service for verification tokens

5. **Password Policy:** Enforce strong passwords (min length, complexity)

6. **Rate Limiting:** Implement rate limiting on auth endpoints to prevent brute force

7. **HTTPS Only:** All auth endpoints must use HTTPS in production

8. **Token Blacklist:** Consider implementing token blacklist for logout functionality

---

## Testing Authentication

### Example: Protected Endpoint

```javascript
// In a controller
module.exports = {
  myAction: async function(req, res) {
    // req.actorContext is available (set by isAuthenticated policy)
    const { userId, role, permissions } = req.actorContext;
    
    // Business logic here
    // Services should receive actorContext, not req.user
    
    return res.json({ message: 'Success', userId });
  }
};
```

### Example: Service Using Actor Context

```javascript
// In a service
module.exports = {
  performAction: async function(actorContext, data) {
    // Service is role-agnostic
    // Authorization already enforced by policies
    
    const { userId, permissions } = actorContext;
    
    // Business logic here
    // No permission checks in service (done in policies)
    
    return result;
  }
};
```

---

## Next Steps

1. ✅ AppUser model created
2. ✅ Authentication policies created
3. ✅ AuthController with multiple signup/login methods
4. ✅ Routes configured
5. ⏳ Install dependencies: `npm install`
6. ⏳ Configure `.env` with JWT_SECRET
7. ⏳ Test authentication endpoints
8. ⏳ Integrate with frontend authentication flow

---

## Related Documentation

- [Phase A: System Constitution](../documentation/00-SYSTEM-CONSTITUTION.md)
- [Phase D: Guard Logic Constitution](../documentation/03-GUARD-LOGIC-CONSTITUTION.md)
- User identity ≠ Student profile (thinking profiles stored separately)

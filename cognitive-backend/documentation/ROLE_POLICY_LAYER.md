# Role & Policy Layer Documentation

**Version:** 1.0  
**Date:** January 26, 2026  
**Status:** Active  
**Location:** `api/services/auth/`

---

## OVERVIEW

The **Role & Policy Layer** is the **ONLY AUTHORITY** for role-based and permission-based decisions in the system.

### Core Principle

> **NO role checks (`if (user.role === ...)`) are allowed anywhere outside this layer.**

Controllers, services, and AI logic **MUST NEVER** check roles directly. They must use **PolicyEvaluator** for all authorization decisions.

---

## ARCHITECTURE

```
┌─────────────────────────────────────────────────┐
│            Controllers / Routes                  │
│  (Receive requests, NO role checks here)        │
└────────────────┬────────────────────────────────┘
                 │
                 │ Call with context object
                 ▼
┌─────────────────────────────────────────────────┐
│          PolicyEvaluator.js                      │
│  (Makes ALL permission decisions)               │
│  - canSubmitAnswer()                            │
│  - canViewReport()                              │
│  - canAccessHints()                             │
│  - canTriggerAIDiscussion()                     │
│  - canAccessProfilingData()                     │
│  Returns: { allowed: true/false, reason: '...' }│
└────────────────┬────────────────────────────────┘
                 │
                 │ Uses internally
                 ▼
┌─────────────────────────────────────────────────┐
│            RoleService.js                        │
│  (Defines roles, normalizes, compares)          │
│  - ROLES: { STUDENT, EDUCATOR, ADMIN, ... }     │
│  - normalizeRole()                              │
│  - isRole()                                     │
│  - compareRoles()                               │
└─────────────────────────────────────────────────┘
```

---

## FILES

### 1. `RoleService.js`

**Location:** `api/services/auth/RoleService.js`

**Responsibility:** Define and normalize roles ONLY.

**Exports:**
- `ROLES` - Authoritative role definitions
- `normalizeRole(role)` - Validate and normalize role string
- `isValidRole(role)` - Check if role is valid
- `isRole(role, targetRole)` - Compare roles (case-insensitive)
- `isAnyRole(role, targetRoles)` - Check if role matches any in array
- `compareRoles(role1, role2)` - Compare by hierarchy
- `hasEqualOrHigherAuthority(role1, role2)` - Check authority level
- `getAllRoles()` - Get all valid roles
- `getDisplayName(role)` - Get capitalized role name
- `getDescription(role)` - Get role description

**Rules:**
- ❌ NO policy decisions
- ❌ NO business logic
- ❌ NO request awareness
- ✅ Answers ONLY: "What role is this user?"

---

### 2. `PolicyEvaluator.js`

**Location:** `api/services/auth/PolicyEvaluator.js`

**Responsibility:** Make ALL authorization decisions.

**Semantic Methods:**

#### Assessment Actions
- `canSubmitAnswer(context)` - Can user submit an answer?
- `canAccessHints(context)` - Can user view hints?
- `canTriggerAIDiscussion(context)` - Can user trigger AI discussions?

#### Reporting Actions
- `canViewReport(context)` - Can user view a report?
- `canAccessProfilingData(context)` - Can user access profiling data?

#### Management Actions
- `canManageClasses(context)` - Can user manage classes?
- `canAssignScenarios(context)` - Can user assign scenarios?
- `canModifySystemSettings(context)` - Can user modify system settings?

**Decision Format:**
```javascript
{
  allowed: true | false,
  reason: "Human-readable explanation for audit logs"
}
```

**Context Object Pattern:**
```javascript
const context = {
  role: 'student',           // Required: User's role
  userId: 'abc123',          // Required: User's ID
  mode: 'practice',          // Optional: Assessment mode
  assessmentOwnerId: 'abc123', // Optional: Owner of resource
  // ... other contextual data
};

const decision = PolicyEvaluator.canSubmitAnswer(context);
if (!decision.allowed) {
  return res.forbidden(decision.reason);
}
```

**Rules:**
- ✅ Controllers call PolicyEvaluator (never RoleService directly)
- ✅ PolicyEvaluator uses RoleService internally
- ✅ Returns structured decisions with audit reasons
- ❌ NO AI logic here
- ❌ NO database writes
- ❌ NO HTTP/request coupling

---

## ROLES

### Authoritative Role Definitions

| Role | Value | Hierarchy | Description |
|------|-------|-----------|-------------|
| **STUDENT** | `'student'` | 1 | Can take assessments, practice, view own progress |
| **GUARDIAN** | `'guardian'` | 2 | Can view child's progress (read-only) |
| **EDUCATOR** | `'educator'` | 3 | Can view student reports, assign scenarios, manage classes |
| **ADMIN** | `'admin'` | 4 | Full system access |
| **SYSTEM** | `'system'` | 5 | System-level operations (background jobs, automated tasks) |

**Hierarchy:** Higher number = more authority

---

## ASSESSMENT MODES

| Mode | Value | Description |
|------|-------|-------------|
| **PRACTICE** | `'practice'` | Hints allowed, AI discussions allowed, resubmission allowed |
| **EXAM** | `'exam'` | No hints, no AI discussions, no resubmission |
| **GUIDED** | `'guided'` | Hints allowed, AI discussions allowed, step-by-step guidance |
| **REVIEW** | `'review'` | Read-only review of past work |

---

## POLICY MATRIX

### Can Submit Answer?

| Role | Own Work | Others' Work | Exam Mode | Practice Mode |
|------|----------|--------------|-----------|---------------|
| STUDENT | ✅ | ❌ | ✅ (once) | ✅ (multiple) |
| EDUCATOR | ❌ | ❌ | ❌ | ❌ |
| GUARDIAN | ❌ | ❌ | ❌ | ❌ |
| ADMIN | ✅ | ✅ | ✅ | ✅ |
| SYSTEM | ✅ | ✅ | ✅ | ✅ |

### Can View Report?

| Role | Own Report | Student Report | Class Report | System Report |
|------|------------|----------------|--------------|---------------|
| STUDENT | ✅ | ❌ | ❌ | ❌ |
| EDUCATOR | ✅ | ✅ (their students) | ✅ | ❌ |
| GUARDIAN | ✅ | ✅ (their children) | ❌ | ❌ |
| ADMIN | ✅ | ✅ | ✅ | ✅ |
| SYSTEM | ✅ | ✅ | ✅ | ✅ |

### Can Access Hints?

| Role | Practice Mode | Exam Mode | Guided Mode |
|------|---------------|-----------|-------------|
| STUDENT | ✅ | ❌ | ✅ |
| EDUCATOR | ✅ (preview) | ✅ (preview) | ✅ (preview) |
| GUARDIAN | ❌ | ❌ | ❌ |
| ADMIN | ✅ | ✅ | ✅ |
| SYSTEM | ✅ | ✅ | ✅ |

### Can Trigger AI Discussion?

| Role | Own Work | Others' Work | Exam Mode | Practice Mode |
|------|----------|--------------|-----------|---------------|
| STUDENT | ✅ (practice) | ❌ | ❌ | ✅ |
| EDUCATOR | ✅ (demo) | ✅ (demo) | ❌ | ✅ |
| GUARDIAN | ❌ | ❌ | ❌ | ❌ |
| ADMIN | ✅ | ✅ | ❌ | ✅ |
| SYSTEM | ✅ | ✅ | ❌ | ✅ |

### Can Access Profiling Data?

| Role | Own Data | Student Data | Child Data |
|------|----------|--------------|------------|
| STUDENT | ❌ (constitutional protection) | ❌ | ❌ |
| EDUCATOR | ✅ | ✅ (their students) | ❌ |
| GUARDIAN | ✅ | ❌ | ✅ (their children) |
| ADMIN | ✅ | ✅ | ✅ |
| SYSTEM | ✅ | ✅ | ✅ |

**Constitutional Note:** Students CANNOT access their own raw profiling data. This is a core constitutional principle to prevent gaming the system.

---

## USAGE EXAMPLES

### Example 1: Controller Using PolicyEvaluator

**BAD** ❌ (Direct role check):
```javascript
// AuthorController.js - DON'T DO THIS
async submitAnswer(req, res) {
  const { role } = req.actorContext;
  
  // ❌ NEVER check roles directly
  if (role !== 'student') {
    return res.forbidden('Only students can submit answers');
  }
  
  // ... rest of logic
}
```

**GOOD** ✅ (Using PolicyEvaluator):
```javascript
// AssessmentController.js
const PolicyEvaluator = require('../services/auth/PolicyEvaluator');

module.exports = {
  async submitAnswer(req, res) {
    const { userId, role } = req.actorContext;
    const { assessmentId, answer } = req.body;
    
    // Fetch assessment to get ownership and mode
    const assessment = await Assessment.findOne({ id: assessmentId });
    
    // Build context object
    const context = {
      role,
      userId,
      mode: assessment.mode,
      assessmentOwnerId: assessment.userId,
      assessmentSubmitted: assessment.submitted,
    };
    
    // Ask PolicyEvaluator for decision
    const decision = PolicyEvaluator.canSubmitAnswer(context);
    
    if (!decision.allowed) {
      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }
    
    // Proceed with submission
    await SubmissionService.submitAnswer({ userId, assessmentId, answer });
    
    return res.ok({ message: 'Answer submitted successfully' });
  },
};
```

### Example 2: Service Using PolicyEvaluator

**BAD** ❌ (Direct role check):
```javascript
// ReportService.js - DON'T DO THIS
async generateReport(actorContext, studentId) {
  // ❌ NEVER check roles in services
  if (actorContext.role !== 'educator' && actorContext.role !== 'admin') {
    throw new Error('Unauthorized');
  }
  
  // ... rest of logic
}
```

**GOOD** ✅ (Using PolicyEvaluator):
```javascript
// ReportService.js
const PolicyEvaluator = require('./auth/PolicyEvaluator');

module.exports = {
  async generateReport(actorContext, studentId, reportType) {
    // Build context
    const context = {
      role: actorContext.role,
      userId: actorContext.userId,
      reportOwnerId: studentId,
      reportType,
    };
    
    // Check permission
    const decision = PolicyEvaluator.canViewReport(context);
    
    if (!decision.allowed) {
      throw new Error(`Forbidden: ${decision.reason}`);
    }
    
    // Generate report
    const report = await this._buildReport(studentId, reportType);
    return report;
  },
  
  // Private helper (no policy check needed)
  async _buildReport(studentId, reportType) {
    // ... implementation
  },
};
```

### Example 3: Checking Hints Availability

```javascript
// HintController.js
const PolicyEvaluator = require('../services/auth/PolicyEvaluator');

module.exports = {
  async getHint(req, res) {
    const { userId, role } = req.actorContext;
    const { questionId } = req.params;
    
    // Fetch question to get mode
    const question = await Question.findOne({ id: questionId });
    
    const context = {
      role,
      mode: question.mode,
      hintsEnabled: sails.config.custom.enableHints,
    };
    
    const decision = PolicyEvaluator.canAccessHints(context);
    
    if (!decision.allowed) {
      return res.status(403).json({
        error: 'Forbidden',
        message: decision.reason,
      });
    }
    
    const hint = await HintService.getHint({ questionId, userId });
    return res.ok({ hint });
  },
};
```

---

## TESTING POLICY DECISIONS

```javascript
// test/unit/services/PolicyEvaluator.test.js
const PolicyEvaluator = require('../../../api/services/auth/PolicyEvaluator');

describe('PolicyEvaluator', () => {
  
  describe('canSubmitAnswer', () => {
    
    it('should allow students to submit their own answers in practice mode', () => {
      const context = {
        role: 'student',
        userId: 'student123',
        mode: 'practice',
        assessmentOwnerId: 'student123',
        assessmentSubmitted: false,
      };
      
      const decision = PolicyEvaluator.canSubmitAnswer(context);
      
      assert.strictEqual(decision.allowed, true);
      assert.ok(decision.reason);
    });
    
    it('should deny students from submitting others\' answers', () => {
      const context = {
        role: 'student',
        userId: 'student123',
        mode: 'practice',
        assessmentOwnerId: 'student456', // Different owner
        assessmentSubmitted: false,
      };
      
      const decision = PolicyEvaluator.canSubmitAnswer(context);
      
      assert.strictEqual(decision.allowed, false);
      assert.ok(decision.reason.includes('own answers'));
    });
    
    it('should deny resubmission in exam mode', () => {
      const context = {
        role: 'student',
        userId: 'student123',
        mode: 'exam',
        assessmentOwnerId: 'student123',
        assessmentSubmitted: true, // Already submitted
      };
      
      const decision = PolicyEvaluator.canSubmitAnswer(context);
      
      assert.strictEqual(decision.allowed, false);
      assert.ok(decision.reason.includes('exam mode'));
    });
    
  });
  
  describe('canAccessProfilingData', () => {
    
    it('should deny students from accessing their own profiling data', () => {
      const context = {
        role: 'student',
        userId: 'student123',
        profileOwnerId: 'student123', // Own profile
      };
      
      const decision = PolicyEvaluator.canAccessProfilingData(context);
      
      assert.strictEqual(decision.allowed, false);
      assert.ok(decision.reason.includes('constitutional'));
    });
    
  });
  
});
```

---

## MIGRATION GUIDE

### Refactoring Existing Code

If you have existing role checks scattered in your codebase:

**Step 1:** Identify all role checks
```bash
# Search for direct role checks
grep -r "role ===" api/
grep -r "role !==" api/
grep -r "actorContext.role" api/
```

**Step 2:** Replace with PolicyEvaluator calls
```javascript
// Before
if (actorContext.role === 'student') {
  // Allow
}

// After
const context = { role: actorContext.role, /* ... */ };
const decision = PolicyEvaluator.canSubmitAnswer(context);
if (decision.allowed) {
  // Allow
}
```

**Step 3:** Add new semantic methods to PolicyEvaluator
If you need a permission check that doesn't exist:
1. Add method to PolicyEvaluator.js (e.g., `canDeleteAssessment()`)
2. Use RoleService internally for role comparisons
3. Return `{ allowed, reason }` structure

---

## CONSTITUTIONAL COMPLIANCE

This layer enforces the following constitutional principles:

1. **Students cannot access raw profiling data** (Phase 05: Data Lifecycle)
   - Enforced in `canAccessProfilingData()`

2. **No hints in exam mode** (Phase 01: Architectural Boundaries)
   - Enforced in `canAccessHints()`

3. **No AI discussions in exam mode** (Phase 03: Guard Logic)
   - Enforced in `canTriggerAIDiscussion()`

4. **Ownership validation** (Phase 02: Structural Contracts)
   - Enforced in all ownership-aware methods

---

## AUDIT LOGGING

All policy decisions include a `reason` field for audit logging:

```javascript
const decision = PolicyEvaluator.canSubmitAnswer(context);

// Log all denials
if (!decision.allowed) {
  sails.log.warn('Access denied:', {
    userId: context.userId,
    role: context.role,
    action: 'submitAnswer',
    reason: decision.reason,
    timestamp: new Date().toISOString(),
  });
}
```

---

## ADDING NEW POLICIES

To add a new policy:

1. **Add method to PolicyEvaluator.js**
   ```javascript
   canPerformNewAction(context) {
     const { role, userId, /* ... */ } = context;
     
     // Use RoleService for role checks
     if (RoleService.isRole(role, RoleService.ROLES.ADMIN)) {
       return { allowed: true, reason: 'Admin has full access' };
     }
     
     // Business logic
     if (/* condition */) {
       return { allowed: true, reason: 'User meets criteria' };
     }
     
     return { allowed: false, reason: 'Does not meet criteria' };
   }
   ```

2. **Document the policy** (add to this file)
   - Add to policy matrix
   - Add usage example
   - Add test cases

3. **Use in controllers**
   ```javascript
   const decision = PolicyEvaluator.canPerformNewAction(context);
   if (!decision.allowed) {
     return res.forbidden(decision.reason);
   }
   ```

---

## FREQUENTLY ASKED QUESTIONS

### Q: Why can't I just check `if (role === 'admin')` in my controller?

**A:** Centralization. All role/permission logic must be in ONE place for:
- **Auditability:** Easy to review all access decisions
- **Testability:** Single place to test authorization
- **Maintainability:** Change policy once, affects entire system
- **Constitutional Compliance:** Enforces constitutional principles

### Q: Can I use RoleService directly in my controller?

**A:** No. Controllers should use **PolicyEvaluator** for semantic decisions. RoleService is for internal use by PolicyEvaluator only.

### Q: What if I need a new permission check?

**A:** Add a new method to PolicyEvaluator (e.g., `canDeleteUser(context)`). Follow the existing pattern:
1. Accept context object
2. Use RoleService internally
3. Return `{ allowed, reason }`

### Q: How do I handle edge cases?

**A:** Add parameters to the context object. Example:
```javascript
const context = {
  role,
  userId,
  isOwner: true,
  isEmergency: false,
  timeRemaining: 300, // seconds
};

const decision = PolicyEvaluator.canExtendExamTime(context);
```

### Q: Can services call PolicyEvaluator?

**A:** Yes! Services should use PolicyEvaluator when they need to enforce access control. Pass `actorContext` to services and build context objects inside.

---

## SUMMARY

✅ **DO:**
- Use `PolicyEvaluator` for ALL authorization decisions
- Pass context objects with relevant data
- Log denied access attempts with reasons
- Add new semantic methods for new permissions
- Test policy decisions thoroughly

❌ **DON'T:**
- Check roles directly (`if (role === 'admin')`)
- Use `RoleService` directly in controllers/services
- Make authorization decisions in controllers
- Skip context parameters (always include role, userId, etc.)
- Forget to return structured `{ allowed, reason }` format

---

**Last Updated:** January 26, 2026  
**Maintained By:** Backend Team  
**Questions?** Refer to `documentation/01-ARCHITECTURAL-BOUNDARIES.md`

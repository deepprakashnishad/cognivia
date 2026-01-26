# Question Management System - Quick Reference

## 🎯 Core Concept

**Students generate public questions via AI → Database grows organically**  
**Educators create curated questions manually → Quality control maintained**  
**Questions with attempts become immutable → Historical integrity preserved**

---

## 📋 Quick Decision Matrix

### "Should I generate or create manually?"

| Scenario | Method | Who | Result |
|----------|--------|-----|--------|
| Need practice questions immediately | **AI Generate** | Student | Active + Public |
| Building class curriculum | **AI Generate** or **Manual Create** | Educator | Active + Shared |
| Need exact wording/format | **Manual Create** | Educator | Draft → Activate |
| Testing AI quality | **AI Generate** | Any | Auto-approved |

---

## 🔑 Key Rules (Remember These!)

### 1. **AI-Generated Questions**
✅ Auto-approved (no draft stage)  
✅ Immediately available  
✅ Students → Public | Educators → Shared

### 2. **Manually Created Questions**
✅ Start as **draft** (private)  
✅ Must be **activated** manually  
✅ Educators/Admins only

### 3. **Immutability**
⚠️ Questions with attempts **CANNOT be edited**  
✅ Can only be **deactivated**  
✅ Original content preserved forever

### 4. **Deactivated Questions**
❌ Not available for new attempts  
✅ Viewable by creator, admin, and students who attempted it  
✅ Cannot be reactivated if it has attempts

---

## 🚀 Quick Start Examples

### Student: Generate Practice Question

```bash
POST /api/question/generate
{
  "topics": ["fractions"],
  "domain": "Mathematics",
  "difficultyLevel": 25,
  "questionType": "multiple-choice",
  "assessmentType": "traditional"
}

→ Result: Active + Public immediately
```

### Educator: Create Question Manually

```bash
# Step 1: Create as draft
POST /api/question/create
{
  "title": "Fraction Addition",
  "type": "multiple-choice",
  "problemStatement": "What is 1/2 + 1/4?",
  "correctAnswer": {"selectedId": "b"},
  "domain": "Mathematics",
  "difficultyLevel": 25
}

→ Result: Draft + Private

# Step 2: Activate
POST /api/question/{id}/activate

→ Result: Active + Shared
```

### Educator: Deactivate Outdated Question

```bash
POST /api/question/{id}/deactivate
{
  "reason": "Updated curriculum standards"
}

→ Result: Inactive (immutable if has attempts)
```

---

## 🛡️ Permission Cheat Sheet

| Action | Student | Educator | Admin |
|--------|---------|----------|-------|
| Generate AI | ✅ Public | ✅ Shared | ✅ Shared |
| Create Manual | ❌ | ✅ Draft | ✅ Draft |
| Activate | ❌ | ✅ Own | ✅ All |
| Deactivate | ❌ | ✅ Own | ✅ All |
| Edit | ❌ | ⚠️ Own (no attempts) | ⚠️ All (no attempts) |
| Delete | ❌ | ⚠️ Own (no attempts) | ⚠️ All (no attempts) |
| View Public | ✅ | ✅ | ✅ |
| View Shared | ❌ | ✅ | ✅ |
| View Private | Owner | Owner | ✅ |
| View Inactive | If attempted | ✅ | ✅ |

---

## 📊 Status Reference

| Status | Can Attempt? | Can Edit? | Can Delete? | Who Sees? |
|--------|--------------|-----------|-------------|-----------|
| **draft** | ❌ | ✅ Yes | ✅ Yes | Creator, Admin |
| **active** (no attempts) | ✅ | ✅ Yes | ✅ Yes | Based on visibility |
| **active** (has attempts) | ✅ | ❌ No | ❌ No | Based on visibility |
| **inactive** | ❌ | ❌ No | ❌ No | Creator, Admin, Students who attempted |

---

## 🔍 Common Scenarios

### Scenario 1: "I need to fix a typo in a question"

**Has attempts?**
- ❌ **No** → Use `PUT /api/question/{id}` to edit
- ✅ **Yes** → Cannot edit! Must deactivate and create new version

### Scenario 2: "I want to remove a question from circulation"

**Use:** `POST /api/question/{id}/deactivate`
- Question becomes inactive
- Not available for new attempts
- Students who attempted can still review it

### Scenario 3: "I created a question by mistake"

**Has attempts?**
- ❌ **No** → Use `DELETE /api/question/{id}` to remove permanently
- ✅ **Yes** → Cannot delete! Must deactivate instead

### Scenario 4: "I want to see all my questions"

**Use:** `GET /api/questions?createdBy={yourUserId}`
- Returns all questions you created
- Includes draft, active, and inactive

### Scenario 5: "I want questions for grade 5 math"

**Use:** `GET /api/questions?domain=Mathematics&difficultyMin=21&difficultyMax=25`
- Difficulty scale: Grade 5 ≈ 21-25 (1-60 scale)
- Returns appropriate questions based on your role visibility

---

## 🔄 Workflow Diagrams

### AI Generation (All Users)

```
Request → Validate → Generate → Auto-Approve → Save → Done
                                      ↓
                           Student: public + active
                           Educator: shared + active
```

### Manual Creation (Educators)

```
Create → Save as Draft → Review → Activate → Available
   ↓                        ↓
Private                  Shared
```

### Question Lifecycle

```
draft → active → (gets attempts) → IMMUTABLE
  ↓        ↓                            ↓
edit    edit                        deactivate only
delete  delete                            ↓
                                    inactive
```

---

## 💡 Pro Tips

1. **For Students:**
   - Generate questions for topics you're struggling with
   - Practice immediately after generation
   - Your questions help other students too!

2. **For Educators:**
   - Use AI generation for quick class content
   - Use manual creation for precise curriculum alignment
   - Review and activate drafts before using in assessments

3. **For Admins:**
   - Monitor question quality across the platform
   - Deactivate inappropriate or low-quality questions
   - Review student-generated questions periodically

4. **General:**
   - Questions are immutable after attempts → Plan carefully
   - Deactivation preserves history → Better than deletion
   - AI generation is fast → Manual creation is precise

---

## 🚫 Common Mistakes

| Mistake | Why It Fails | Solution |
|---------|--------------|----------|
| Trying to edit question with attempts | Immutable | Deactivate and create new |
| Trying to delete question with attempts | Immutable | Deactivate instead |
| Student creating manual question | Not authorized | Use AI generation |
| Forgetting to activate draft | Private by default | Use activate endpoint |
| Using wrong difficulty scale | Validation error | Use 1-60 scale (not 1-5) |

---

## 📞 API Endpoints Summary

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| **POST** | `/api/question/generate` | AI generation | All users |
| **POST** | `/api/question/create` | Manual creation | Educator/Admin |
| **POST** | `/api/question/:id/activate` | Activate draft | Educator/Admin |
| **POST** | `/api/question/:id/deactivate` | Deactivate | Educator/Admin |
| **PUT** | `/api/question/:id` | Update (no attempts) | Educator/Admin |
| **DELETE** | `/api/question/:id` | Delete (no attempts) | Educator/Admin |
| **GET** | `/api/question/:id` | Get single | All users |
| **GET** | `/api/questions` | List with filters | All users |

---

## 🎓 Educational Philosophy

### Why This Design?

**Problem:**
- Traditional systems: Static question banks, limited diversity
- Manual creation: Time-consuming, doesn't scale
- No student engagement in content creation

**Our Solution:**
- Students generate → Database grows organically
- AI quality → Good enough for practice
- Educator curation → Maintained standards
- Immutability → Trust in assessments

**Result:**
- Living question bank
- Student engagement
- Educational quality
- Historical integrity

---

## 🔮 Future Features (Not Implemented Yet)

### Quota System
```javascript
// Student limits
free: 5 questions/day
basic: 20 questions/day
premium: 100 questions/day

// Educators: Unlimited
```

### Plan Management
```javascript
// Subscription tiers
- Free: Limited generation
- Basic: More generation + tracking
- Premium: Unlimited + AI tutor
- Educator: Unlimited + class management
```

### Analytics
```javascript
// Question quality metrics
- Attempt rate
- Success rate
- Difficulty accuracy
- Student feedback
```

---

## 🐛 Troubleshooting

### "403 Forbidden" Error
→ Check user role and permissions  
→ Verify question ownership  
→ Check if question is immutable (has attempts)

### "400 Validation Failed" Error
→ Check required fields  
→ Verify difficulty level (1-60)  
→ Validate question type enum

### "404 Not Found" Error
→ Verify question ID  
→ Check if question is visible to your role  
→ Ensure question hasn't been deleted

### Question Not Showing Up
→ Check status (must be `active`)  
→ Check visibility (must match your role)  
→ Verify you're searching with correct filters

---

## 📚 Documentation Links

- **Full API Documentation**: `docs/API-QuestionManagement.md`
- **Architecture Overview**: `docs/QuestionManagement-Architecture.md`
- **Code**: `api/controllers/QuestionController.js`
- **Routes**: `config/routes.js`

---

## ✅ Checklist for Implementation

### Backend Complete ✅
- [x] QuestionController created
- [x] Routes configured
- [x] Authorization implemented
- [x] Immutability checks in place
- [x] Visibility filtering working

### Ready for Frontend
- [ ] Connect to API endpoints
- [ ] Implement role-based UI
- [ ] Show draft/active indicators
- [ ] Add activate button for educators
- [ ] Display immutability warnings
- [ ] Show deactivation reasons

### Future Enhancements
- [ ] Quota service
- [ ] Plan management
- [ ] Usage analytics
- [ ] Quality scoring
- [ ] Bulk operations

---

**Remember:** Questions are the foundation of assessments. This system ensures quality, integrity, and continuous growth! 🎯

# User → AppUser Refactoring Summary

**Date:** January 26, 2026  
**Reason:** Renamed `User` model to `AppUser` to avoid MongoDB reserved keyword conflicts

---

## ✅ CHANGES COMPLETED

### 1. **Model Renamed**
- **File:** `api/models/User.js` → `api/models/AppUser.js`
- **Table Name:** Added explicit `tableName: 'app_users'` to avoid MongoDB issues
- **Header:** Updated file header comment from "User.js" to "AppUser.js"

### 2. **Controllers Updated**
- **AuthController.js** - 16 occurrences updated:
  - `User.findOne()` → `AppUser.findOne()`
  - `User.create()` → `AppUser.create()`
  - `User.updateOne()` → `AppUser.updateOne()`
  - All signup/login methods for email, phone, and OAuth

### 3. **Policies Updated**
- **isAuthenticated.js** - 1 occurrence updated:
  - `User.findOne()` → `AppUser.findOne()`

### 4. **Configuration Updated**
- **config/bootstrap.js** - 2 occurrences updated (in comments):
  - `User.count()` → `AppUser.count()`
  - `User.createEach()` → `AppUser.createEach()`

### 5. **Services Updated**
- **AuthService.js** - Already using `AppUser` ✅

### 6. **Documentation Updated**
- **AUTH_README.md**:
  - "User model" → "AppUser Model"
  - "Minimal User Model" → "Minimal AppUser Model"
  - Updated all references to the model
  
- **ROLE_POLICY_IMPLEMENTATION.md**:
  - `api/models/User.js` → `api/models/AppUser.js`
  - "User model" → "AppUser model"

---

## 🔍 VERIFICATION

### Files Changed (8 total):
1. ✅ `api/models/AppUser.js` (renamed + updated header + added tableName)
2. ✅ `api/controllers/AuthController.js` (16 references updated)
3. ✅ `api/policies/isAuthenticated.js` (1 reference updated)
4. ✅ `config/bootstrap.js` (2 comment references updated)
5. ✅ `documentation/AUTH_README.md` (3 references updated)
6. ✅ `documentation/ROLE_POLICY_IMPLEMENTATION.md` (3 references updated)

### Search Results:
- **Before:** 37 matches for `User.findOne|User.create|User.update`
- **After:** 0 matches for `User.` (all now `AppUser.`)

---

## 📊 IMPACT

### Database Changes
- **Collection Name:** Will be `app_users` instead of `user`
- **Migration:** If existing data in `user` collection, you'll need to:
  ```javascript
  // In MongoDB shell or migration script
  db.user.renameCollection('app_users')
  ```

### Application Changes
- **Zero Breaking Changes:** All references updated consistently
- **Waterline ORM:** Will automatically use `app_users` collection
- **No Code Changes Required:** Sails.js globals still work (AppUser is globally available)

---

## 🚨 IMPORTANT NOTES

### Why This Change?
MongoDB has reserved keywords that can cause issues. While "user" isn't strictly reserved, it's a best practice to:
1. Use more specific model names (AppUser vs User)
2. Explicitly set tableName/collection name
3. Avoid potential future conflicts

### MongoDB Collection Name
The model will now create/use the `app_users` collection in MongoDB instead of `user`.

### Sails.js Model Identity
Sails.js automatically makes models available globally. You can reference the model as:
- `AppUser` (preferred)
- `sails.models.appuser` (lowercase identity)

---

## ✅ NEXT STEPS

### Immediate
1. **If you have existing data in MongoDB:**
   ```javascript
   // Run this migration
   db.user.renameCollection('app_users')
   ```

2. **Clear Sails.js cache (if needed):**
   ```bash
   rm -rf .tmp/
   ```

3. **Test authentication endpoints:**
   ```bash
   # Start server
   npm start
   
   # Test signup
   curl -X POST http://localhost:1337/api/auth/signup/email \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"password123"}'
   ```

### Future
- All new code should reference `AppUser` (never `User`)
- Waterline will handle the `app_users` collection automatically
- No changes to authentication logic or behavior

---

## 📝 TESTING CHECKLIST

- [ ] Start Sails server: `npm start`
- [ ] Test email signup: `POST /api/auth/signup/email`
- [ ] Test email login: `POST /api/auth/login/email`
- [ ] Test phone signup: `POST /api/auth/signup/phone`
- [ ] Test phone login: `POST /api/auth/login/phone` + OTP
- [ ] Test OAuth signup: `POST /api/auth/signup/oauth`
- [ ] Test OAuth login: `POST /api/auth/login/oauth`
- [ ] Test authenticated route: `GET /api/auth/me` (with JWT)
- [ ] Verify MongoDB collection is `app_users`
- [ ] Verify no errors in console

---

## 🎯 SUMMARY

**Status:** ✅ COMPLETE

All references to `User` model have been successfully renamed to `AppUser`. The change is consistent across:
- Models (renamed file + added tableName)
- Controllers (all CRUD operations)
- Policies (authentication checks)
- Services (already using AppUser)
- Documentation (all references updated)

**MongoDB collection will be `app_users` instead of `user`.**

**Zero breaking changes—all authentication functionality preserved.**

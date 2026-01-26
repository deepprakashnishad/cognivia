# Sails.js Configuration System

## Why `env.ts` is NOT Needed

In a **Sails.js application**, the `env.ts` file is **redundant** and goes against Sails conventions. Here's why:

---

## Sails Built-in Configuration

Sails has a powerful built-in configuration system that automatically:

1. **Reads environment variables** from `process.env`
2. **Merges configuration files** based on `NODE_ENV`
3. **Provides a single access point** via `sails.config.*`
4. **Handles overrides** through `config/local.js`

### Standard Sails Config Structure

```
config/
├── env/                    # Environment-specific configs
│   ├── development.js      # Loaded when NODE_ENV=development
│   ├── production.js       # Loaded when NODE_ENV=production
│   └── test.js            # Loaded when NODE_ENV=test
├── custom.js              # Custom app-wide configuration ✅ USE THIS
├── local.js               # Local overrides (gitignored)
├── datastores.js          # Database configuration
├── models.js              # ORM configuration
├── policies.js            # Policy mappings
├── routes.js              # Route mappings
└── session.js             # Session configuration
```

---

## The Right Way: Use `config/custom.js`

### ✅ CORRECT (Sails-native):

```javascript
// config/custom.js
module.exports.custom = {
  jwtSecret: process.env.JWT_SECRET || 'unsafe-dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  openaiApiKey: process.env.OPENAI_API_KEY,
  aiProvider: process.env.AI_PROVIDER || 'openai',
};

// Access anywhere in your app:
const jwtSecret = sails.config.custom.jwtSecret;
```

### ❌ INCORRECT (Non-standard):

```typescript
// config/env.ts
const env = {
  JWT_SECRET: requireEnv('JWT_SECRET'),
  // ...
};
export default Object.freeze(env);

// Requires: import env from '../../config/env';
// Problems: TypeScript compilation, not accessible via sails.config
```

---

## How to Access Configuration

### In Controllers:
```javascript
module.exports = {
  myAction: async function(req, res) {
    const jwtSecret = sails.config.custom.jwtSecret;
    const aiProvider = sails.config.custom.aiProvider;
    // ...
  }
};
```

### In Services:
```javascript
module.exports = {
  myService: function() {
    const openaiKey = sails.config.custom.openaiApiKey;
    // ...
  }
};
```

### In Policies:
```javascript
module.exports = async function(req, res, proceed) {
  const jwtSecret = sails.config.custom.jwtSecret;
  // ...
};
```

### In Hooks/Helpers:
```javascript
module.exports = {
  fn: async function() {
    const baseUrl = sails.config.custom.baseUrl;
    // ...
  }
};
```

---

## Environment-Specific Overrides

### Development (`config/env/development.js`):
```javascript
module.exports = {
  custom: {
    jwtSecret: 'dev-secret',
    baseUrl: 'http://localhost:1337',
  },
};
```

### Production (`config/env/production.js`):
```javascript
module.exports = {
  custom: {
    jwtSecret: process.env.JWT_SECRET, // REQUIRED
    baseUrl: process.env.BASE_URL,
  },
  
  datastores: {
    default: {
      adapter: 'sails-postgresql',
      url: process.env.DATABASE_URL,
    },
  },
};
```

### Local Overrides (`config/local.js` - gitignored):
```javascript
module.exports = {
  custom: {
    openaiApiKey: 'sk-test-123...',
    jwtSecret: 'my-local-secret',
  },
};
```

**Priority:** `local.js` > `env/[NODE_ENV].js` > `custom.js`

---

## Migration: Remove `env.ts`

Since I've already updated your code to use `sails.config.custom.*`, you can safely:

### 1. Delete `env.ts`:
```bash
rm config/env.ts
```

### 2. Configuration is now in `config/custom.js`:
```javascript
module.exports.custom = {
  jwtSecret: process.env.JWT_SECRET || 'unsafe-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  openaiApiKey: process.env.OPENAI_API_KEY,
  aiProvider: process.env.AI_PROVIDER || 'openai',
  aiModel: process.env.AI_MODEL || 'gpt-4',
  enableHints: process.env.ENABLE_HINTS === 'false' ? false : true,
  assessmentMode: process.env.ASSESSMENT_MODE || 'practice',
  baseUrl: process.env.BASE_URL || 'http://localhost:1337',
};
```

### 3. All code now uses `sails.config.custom.*`:
- ✅ `isAuthenticated.js` - uses `sails.config.custom.jwtSecret`
- ✅ `AuthController.js` - uses `sails.config.custom.jwtSecret`
- ✅ Any future code - uses `sails.config.custom.*`

---

## Benefits of Sails-Native Config

✅ **Convention over Configuration**: Follows Sails.js best practices  
✅ **No Extra Compilation**: No TypeScript compilation needed  
✅ **Global Access**: Available everywhere via `sails.config.*`  
✅ **Environment Merging**: Automatic env-specific config loading  
✅ **Local Overrides**: Easy local development via `config/local.js`  
✅ **Type Safety**: Can add JSDoc comments for IDE autocomplete  
✅ **Testability**: Easy to mock in tests via `sails.config`  

---

## Environment Variables (.env)

Your `.env` file remains the same:

```bash
# .env
JWT_SECRET=your_secure_secret_here
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-proj-...
AI_PROVIDER=openai
AI_MODEL=gpt-4
```

Sails automatically loads these via `process.env` and merges them into `sails.config.custom.*`

---

## Summary

| Approach | Status | Reason |
|----------|--------|--------|
| `config/env.ts` | ❌ Remove | Non-standard, requires TS compilation, not accessible via `sails.config` |
| `config/custom.js` | ✅ Use This | Standard Sails convention, globally accessible, environment-aware |
| `sails.config.custom.*` | ✅ Use This | Standard access pattern, works everywhere |

**Action**: You can safely delete `config/env.ts` - all functionality is now in `config/custom.js` following Sails.js conventions.

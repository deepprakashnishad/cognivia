# Cognivia Frontend - Architecture & Guidelines

**Created**: January 27, 2026  
**Last Updated**: January 27, 2026  
**Version**: 1.0

---

## 🎯 Golden Rules

These are the non-negotiable principles that guide all frontend development:

### 1. **Documentation in `documentation/` Folder**
- All architectural docs, guidelines, and API references go in `/documentation`
- Keep frontend-specific docs prefixed with `Frontend-`
- Update docs whenever new patterns or components are added

### 2. **Centralized CSS & Theming**
- Use Tailwind CSS with custom theme configuration
- Define all colors, spacing, typography in `tailwind.config.js`
- CSS variables in `:root` for runtime theme switching
- No inline styles or scattered CSS files
- Theme can be updated from a single source

### 3. **Light & Dark Theme Support**
- Both themes must be supported from day one
- User preference stored in localStorage
- Smooth transitions between themes
- All components must work in both modes
- Test every UI component in both themes

### 4. **Modern, Usable, Comfortable UI**
- Prioritize **usability** over aesthetics
- Comfort: proper spacing, readable fonts, no eye strain
- Ease: intuitive navigation, clear CTAs, minimal cognitive load
- Modern: clean design, subtle animations, contemporary patterns
- NOT jazzy: avoid excessive animations, gradients, or flashy effects

### 5. **Component Reusability & Separation of Concerns**
- Break UI into reusable components
- Separate **integration logic** from **UI components**
- Pages = Integration logic + layout
- Components = Pure UI (presentational)
- Services = API calls and business logic
- Constants = Paths, configs, and static values

---

## 📁 Project Structure

```
cognitive-frontend/
├── documentation/                    # All docs go in root documentation folder
├── src/
│   ├── assets/                      # Images, icons, fonts
│   ├── components/                  # Reusable UI components
│   │   ├── common/                  # Generic components (Button, Input, Card)
│   │   ├── layout/                  # Layout components (Header, Footer, Sidebar)
│   │   └── forms/                   # Form-specific components
│   ├── pages/                       # Page components with integration logic
│   │   ├── Auth/                    # Authentication pages (Login, Register, etc.)
│   │   ├── Dashboard/               # Dashboard pages
│   │   └── Questions/               # Question-related pages
│   ├── services/                    # API integration layer
│   │   ├── api.ts                   # Axios instance & interceptors
│   │   ├── authService.ts           # Authentication APIs
│   │   ├── questionService.ts       # Question APIs
│   │   └── index.ts                 # Service exports
│   ├── constants/                   # Configuration & constants
│   │   ├── config.ts                # Environment config (API base URL)
│   │   ├── apiPaths.ts              # API endpoint paths
│   │   └── routes.ts                # Frontend route paths
│   ├── contexts/                    # React contexts (Theme, Auth)
│   │   ├── ThemeContext.tsx         # Theme provider
│   │   └── AuthContext.tsx          # Auth state management
│   ├── hooks/                       # Custom React hooks
│   │   ├── useTheme.ts              # Theme hook
│   │   └── useAuth.ts               # Auth hook
│   ├── types/                       # TypeScript type definitions
│   │   ├── auth.types.ts
│   │   ├── question.types.ts
│   │   └── common.types.ts
│   ├── utils/                       # Utility functions
│   │   ├── storage.ts               # localStorage helpers
│   │   └── validation.ts            # Form validation
│   ├── styles/                      # Global styles
│   │   ├── index.css                # Global CSS & Tailwind imports
│   │   └── theme.css                # Theme CSS variables
│   ├── App.tsx                      # Root component with routing
│   └── main.tsx                     # Entry point
├── .env                             # Environment variables
├── tailwind.config.js               # Tailwind theme configuration
├── vite.config.ts                   # Vite configuration
└── package.json
```

---

## 🎨 Theme System

### Centralized Theme Configuration

**Location**: `tailwind.config.js`

```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class', // Enable dark mode with class strategy
  theme: {
    extend: {
      colors: {
        // Light theme colors
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          // ... full scale
          600: '#0284c7',
          700: '#0369a1',
        },
        // Dark theme equivalents defined in CSS variables
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        // Custom spacing if needed
      }
    },
  },
  plugins: [],
}
```

### CSS Variables for Runtime Theming

**Location**: `src/styles/theme.css`

```css
:root {
  /* Light theme (default) */
  --color-background: #ffffff;
  --color-surface: #f9fafb;
  --color-text-primary: #111827;
  --color-text-secondary: #6b7280;
  --color-border: #e5e7eb;
  --color-primary: #0284c7;
  --color-primary-hover: #0369a1;
}

.dark {
  /* Dark theme */
  --color-background: #0f172a;
  --color-surface: #1e293b;
  --color-text-primary: #f1f5f9;
  --color-text-secondary: #94a3b8;
  --color-border: #334155;
  --color-primary: #38bdf8;
  --color-primary-hover: #0ea5e9;
}
```

### Theme Switching

- User preference stored in `localStorage.theme`
- Applied via `<html class="dark">` or `<html class="light">`
- Toggle component in header
- System preference detection on first load

---

## 🔌 API Integration Pattern

### Base Configuration

**File**: `src/constants/config.ts`

```typescript
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:1337';
export const API_TIMEOUT = 10000; // 10 seconds
```

### API Path Constants

**File**: `src/constants/apiPaths.ts`

```typescript
export const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH: '/api/auth/refresh',
};

export const QUESTION_ENDPOINTS = {
  GENERATE: '/api/question/generate',
  CREATE: '/api/question/create',
  LIST: '/api/questions',
  GET: (id: string) => `/api/question/${id}`,
  UPDATE: (id: string) => `/api/question/${id}`,
  DELETE: (id: string) => `/api/question/${id}`,
};
```

### Axios Instance

**File**: `src/services/api.ts`

```typescript
import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT } from '../constants/config';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 (Unauthorized)
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### Service Layer

**File**: `src/services/authService.ts`

```typescript
import api from './api';
import { AUTH_ENDPOINTS } from '../constants/apiPaths';
import type { LoginRequest, LoginResponse } from '../types/auth.types';

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await api.post(AUTH_ENDPOINTS.LOGIN, credentials);
    return response.data;
  },
  
  async logout(): Promise<void> {
    await api.post(AUTH_ENDPOINTS.LOGOUT);
    localStorage.removeItem('authToken');
  },
};
```

---

## 🧩 Component Design Principles

### 1. Reusable Components

All reusable UI components go in `src/components/common/`

**Example**: Button Component

```tsx
// src/components/common/Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  ...props
}) => {
  return (
    <button
      className={`btn btn-${variant} btn-${size}`}
      {...props}
    >
      {children}
    </button>
  );
};
```

### 2. Separation of Concerns

**Pages = Integration Logic + UI Layout**

```tsx
// src/pages/Auth/Login.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { LoginForm } from '../../components/forms/LoginForm';

export const LoginPage: React.FC = () => {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Integration logic
  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await authService.login({ email, password });
      localStorage.setItem('authToken', response.token);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid credentials');
    }
  };

  // UI rendering with separated form component
  return (
    <div className="login-page">
      <LoginForm onSubmit={handleLogin} error={error} />
    </div>
  );
};
```

**Components = Pure UI (Presentational)**

```tsx
// src/components/forms/LoginForm.tsx
interface LoginFormProps {
  onSubmit: (email: string, password: string) => void;
  error?: string;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, error }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Pure UI - no API calls or business logic */}
    </form>
  );
};
```

---

## 🎭 Routing Strategy

**File**: `src/constants/routes.ts`

```typescript
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  QUESTIONS: {
    LIST: '/questions',
    GENERATE: '/questions/generate',
    DETAIL: (id: string) => `/questions/${id}`,
  },
};
```

**Usage in App.tsx**:

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTES } from './constants/routes';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
        {/* ... */}
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 🎯 TypeScript Best Practices

### Type Definitions

**File**: `src/types/auth.types.ts`

```typescript
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: 'student' | 'educator' | 'admin';
    fullName: string;
  };
}

export interface AuthState {
  isAuthenticated: boolean;
  user: LoginResponse['user'] | null;
  token: string | null;
}
```

### Component Props with Types

```typescript
interface CardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, description, children, className }) => {
  return (
    <div className={`card ${className}`}>
      {/* ... */}
    </div>
  );
};
```

---

## ✅ Code Quality Checklist

Before committing any component or page, ensure:

- [ ] Component is reusable (if it should be)
- [ ] Integration logic is separated from UI
- [ ] Works in both light and dark themes
- [ ] Uses constants for API paths and routes
- [ ] TypeScript types are defined
- [ ] Tailwind classes used (no inline styles)
- [ ] Responsive design implemented
- [ ] Accessible (ARIA labels, keyboard navigation)
- [ ] Error states handled gracefully
- [ ] Loading states displayed appropriately

---

## 🔄 Development Workflow

### 1. **New Feature**
1. Create type definitions in `src/types/`
2. Add API paths to `src/constants/apiPaths.ts`
3. Create service in `src/services/`
4. Build reusable components in `src/components/`
5. Create page with integration logic in `src/pages/`
6. Add route to `src/constants/routes.ts`
7. Update `App.tsx` with new route

### 2. **Testing**
- Test in both light and dark modes
- Test responsive design (mobile, tablet, desktop)
- Test error scenarios (network failures, validation errors)
- Test with slow network (loading states)

### 3. **Documentation**
- Update this document for new patterns
- Add inline comments for complex logic
- Update API path constants documentation

---

## 🎨 Design System Reference

### Colors

| Purpose | Light Mode | Dark Mode |
|---------|-----------|-----------|
| Background | `#ffffff` | `#0f172a` |
| Surface | `#f9fafb` | `#1e293b` |
| Primary | `#0284c7` | `#38bdf8` |
| Text Primary | `#111827` | `#f1f5f9` |
| Text Secondary | `#6b7280` | `#94a3b8` |
| Border | `#e5e7eb` | `#334155` |

### Typography

- **Font Family**: Inter (primary), system-ui (fallback)
- **Heading Sizes**: 
  - H1: `text-4xl` (36px)
  - H2: `text-3xl` (30px)
  - H3: `text-2xl` (24px)
  - H4: `text-xl` (20px)
- **Body**: `text-base` (16px)
- **Small**: `text-sm` (14px)

### Spacing

- **Tight**: `space-y-2` (0.5rem)
- **Normal**: `space-y-4` (1rem)
- **Relaxed**: `space-y-6` (1.5rem)
- **Loose**: `space-y-8` (2rem)

### Shadows

- **Small**: `shadow-sm`
- **Medium**: `shadow-md`
- **Large**: `shadow-lg`

---

## 🚀 Quick Start for New Developers

1. **Read this document** completely
2. **Explore the folder structure** to understand organization
3. **Check existing components** before creating new ones
4. **Follow the patterns** established in existing code
5. **Test in both themes** before marking work complete
6. **Update documentation** when adding new patterns

---

## 📚 Additional Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Router Documentation](https://reactrouter.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Axios Documentation](https://axios-http.com/docs/intro)

---

**Remember**: Consistency is key. When in doubt, follow existing patterns in the codebase.

# Frontend Setup - Quick Start Guide

**Date**: January 27, 2026  
**Purpose**: Get the frontend up and running quickly

---

## Prerequisites

- ✅ Node.js 18+ installed
- ✅ Backend running at `http://localhost:1337`
- ✅ Git repository cloned

---

## Installation

```bash
# Navigate to frontend folder
cd cognitive-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at: `http://localhost:5173`

---

## Environment Configuration

Create or verify `.env` file:

```bash
# Backend API URL
VITE_API_URL=http://localhost:1337
```

---

## Test the Login Page

1. **Start backend** (in separate terminal):
   ```bash
   cd cognitive-backend
   npm start
   ```

2. **Start frontend**:
   ```bash
   cd cognitive-frontend
   npm run dev
   ```

3. **Open browser**: `http://localhost:5173`

4. **Test login** with existing user credentials

---

## Project Structure Overview

```
cognitive-frontend/
├── src/
│   ├── components/common/     # Reusable UI components
│   ├── pages/Auth/            # Authentication pages
│   ├── services/              # API integration
│   ├── constants/             # Config & paths
│   ├── contexts/              # React contexts
│   ├── types/                 # TypeScript types
│   └── styles/                # Global CSS
├── .env                       # Environment variables
├── tailwind.config.js         # Tailwind theme
├── package.json               # Dependencies
└── vite.config.ts             # Vite configuration
```

---

## Available Scripts

```bash
# Development server (with hot reload)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

---

## Key Features Implemented

### ✅ Authentication
- Login page with email/password
- Token-based authentication
- Auto-redirect based on user role
- Remember me functionality

### ✅ Theming
- Light/dark mode toggle
- Persistent theme preference
- System preference detection
- Smooth transitions

### ✅ UI Components
- Button (5 variants, 3 sizes)
- Input (with label, error, icons)
- Card (with hover effects)
- All responsive and accessible

### ✅ API Integration
- Axios instance with interceptors
- Auto token attachment
- Error handling
- Request/response logging (dev mode)

---

## Testing Login

### Valid Login
```
Email: student@example.com
Password: password123
Expected: Redirect to student dashboard
```

### Invalid Login
```
Email: wrong@example.com
Password: wrongpass
Expected: Error message displayed
```

---

## Theme Toggle

Click the **moon/sun icon** in the top-right corner to switch between light and dark themes.

---

## Folder Conventions

### Components
- **Reusable components** → `components/common/`
- **Page-specific components** → `components/[feature]/`
- **Layout components** → `components/layout/`

### Pages
- **Auth pages** → `pages/Auth/`
- **Student pages** → `pages/Student/`
- **Educator pages** → `pages/Educator/`
- **Admin pages** → `pages/Admin/`

### Services
- **API calls** → `services/`
- **One service per feature** (e.g., `authService.ts`, `questionService.ts`)

### Constants
- **Configuration** → `constants/config.ts`
- **API paths** → `constants/apiPaths.ts`
- **Routes** → `constants/routes.ts`

---

## Documentation

All documentation is in the `/documentation` folder:

- `Frontend-Architecture-Guidelines.md` - Complete guidelines
- `Frontend-Login-Implementation.md` - Login implementation details
- `Frontend-Setup-QuickStart.md` - This file

---

## Troubleshooting

### Port already in use
```bash
# Kill process on port 5173
npx kill-port 5173

# Or use different port
npm run dev -- --port 3000
```

### Dependencies not installing
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Types not recognized
```bash
# Restart TypeScript server in VS Code
# Cmd+Shift+P → "Restart TS Server"
```

### Tailwind not working
```bash
# Restart dev server
# Ctrl+C, then npm run dev
```

---

## Next Steps

1. ✅ **Test login** with backend
2. ✅ **Create Student Dashboard** page
3. ✅ **Create Question Generation** page
4. ✅ **Add protected routes** (auth guard)
5. ✅ **Create Register page**

---

## Support

- **Documentation**: `/documentation` folder
- **Backend Docs**: See `cognitive-backend/docs`
- **Issues**: Create GitHub issue

---

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.0 | UI library |
| TypeScript | 5.9.3 | Type safety |
| Vite | 7.2.4 | Build tool |
| Tailwind CSS | 3.x | Styling |
| React Router | 6.x | Routing |
| Axios | Latest | HTTP client |

---

**Status**: Ready to develop! 🚀  
**Last Updated**: January 27, 2026

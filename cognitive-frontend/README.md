# Cognivia Frontend# React + TypeScript + Vite



**Modern React application** for Cognivia learning platform with full TypeScript support, light/dark themes, and seamless backend integration.This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.



---Currently, two official plugins are available:



## 🚀 Quick Start- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh

- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

```bash

# Install dependencies## React Compiler

npm install

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

# Start development server

npm run dev## Expanding the ESLint configuration



# Open browser at http://localhost:5173If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```

```js

---export default defineConfig([

  globalIgnores(['dist']),

## 📋 Prerequisites  {

    files: ['**/*.{ts,tsx}'],

- Node.js 18+    extends: [

- Backend running at `http://localhost:1337`      // Other configs...

- Git repository cloned

      // Remove tseslint.configs.recommended and replace with this

---      tseslint.configs.recommendedTypeChecked,

      // Alternatively, use this for stricter rules

## 🎯 Features      tseslint.configs.strictTypeChecked,

      // Optionally, add this for stylistic rules

✅ **Authentication System**      tseslint.configs.stylisticTypeChecked,

- Email/password login

- Token-based auth      // Other configs...

- Auto-redirect based on role    ],

- Remember me functionality    languageOptions: {

      parserOptions: {

✅ **Theme System**        project: ['./tsconfig.node.json', './tsconfig.app.json'],

- Light & dark modes        tsconfigRootDir: import.meta.dirname,

- Persistent theme preference      },

- System preference detection      // other options...

- Smooth transitions    },

  },

✅ **Reusable Components**])

- Button (5 variants, 3 sizes)```

- Input (with validation, icons)

- Card (with hover effects)You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

- All responsive & accessible

```js

✅ **API Integration**// eslint.config.js

- Axios with interceptorsimport reactX from 'eslint-plugin-react-x'

- Auto token attachmentimport reactDom from 'eslint-plugin-react-dom'

- Error handling

- Request/response loggingexport default defineConfig([

  globalIgnores(['dist']),

---  {

    files: ['**/*.{ts,tsx}'],

## 📁 Project Structure    extends: [

      // Other configs...

```      // Enable lint rules for React

src/      reactX.configs['recommended-typescript'],

├── components/common/    # Reusable UI components      // Enable lint rules for React DOM

├── pages/Auth/           # Authentication pages      reactDom.configs.recommended,

├── services/             # API integration layer    ],

├── constants/            # Config, API paths, routes    languageOptions: {

├── contexts/             # React contexts (Theme, Auth)      parserOptions: {

├── types/                # TypeScript type definitions        project: ['./tsconfig.node.json', './tsconfig.app.json'],

└── styles/               # Global CSS & theme variables        tsconfigRootDir: import.meta.dirname,

```      },

      // other options...

---    },

  },

## 🛠️ Tech Stack])

```

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.0 | UI library |
| TypeScript | 5.9.3 | Type safety |
| Vite | 7.2.4 | Build tool |
| Tailwind CSS | 3.x | Styling |
| React Router | 6.x | Routing |
| Axios | Latest | HTTP client |

---

## 📝 Available Scripts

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

## 🎨 Theme System

### Light Mode (Default)
- Clean white background
- Blue primary color
- Subtle shadows

### Dark Mode
- Dark slate background
- Light blue accents
- Comfortable contrast

Toggle theme using the moon/sun icon in the top-right corner.

---

## 🔌 Backend Integration

### Environment Configuration

Create or verify `.env` file:

```bash
VITE_API_URL=http://localhost:1337
```

### Expected Backend Endpoint

```
POST /api/auth/login
```

**Request:**
```json
{
  "email": "student@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "student@example.com",
    "fullName": "John Doe",
    "role": "student"
  }
}
```

---

## 📚 Documentation

Complete documentation is available in `/documentation`:

- **[Frontend-Documentation-Index.md](../documentation/Frontend-Documentation-Index.md)** - Start here
- **[Frontend-Setup-QuickStart.md](../documentation/Frontend-Setup-QuickStart.md)** - Installation & setup
- **[Frontend-Architecture-Guidelines.md](../documentation/Frontend-Architecture-Guidelines.md)** - Design patterns
- **[Frontend-Login-Implementation.md](../documentation/Frontend-Login-Implementation.md)** - Auth implementation

---

## 🎯 Golden Rules

1. **Documentation** in `/documentation` folder
2. **Centralized CSS** with Tailwind + CSS variables
3. **Light & dark theme** support
4. **Modern, usable UI** (not jazzy)
5. **Component reusability** & separation of concerns

---

## 🧪 Testing

### Test Login

```
Email: student@example.com
Password: password123
Expected: Redirect to student dashboard
```

### Test Theme Toggle

Click moon/sun icon (top-right) to switch themes.

---

## 🐛 Troubleshooting

### Port already in use
```bash
npx kill-port 5173
# Or use different port
npm run dev -- --port 3000
```

### Dependencies not installing
```bash
rm -rf node_modules package-lock.json
npm install
```

### Tailwind not working
Restart dev server (Ctrl+C, then `npm run dev`)

---

## 📦 Build for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

Build output will be in `dist/` folder.

---

## 🔐 Security Notes

- JWT stored in localStorage (consider httpOnly cookies for production)
- Use HTTPS in production
- Configure backend CORS properly
- Both client and server-side validation

---

## 🗺️ Roadmap

### Current (v1.0)
- ✅ Login page
- ✅ Theme system
- ✅ Reusable components
- ✅ API integration

### Next Steps
- [ ] Student Dashboard
- [ ] Question Generation
- [ ] Register page
- [ ] Protected routes

---

## 🤝 Contributing

1. Read `/documentation/Frontend-Architecture-Guidelines.md`
2. Follow golden rules
3. Create reusable components
4. Test in both themes
5. Update documentation

---

## 📄 License

Proprietary - Cognivia Learning Platform

---

## 📞 Support

- **Documentation**: `/documentation` folder
- **Backend Docs**: See `cognitive-backend/docs`
- **Issues**: Create GitHub issue

---

**Built with** ❤️ **by Cognivia Team**

**Last Updated**: January 27, 2026

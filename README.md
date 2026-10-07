# StudyBridge - Smart Study Planner

**Your personal study space, perfectly organized**

A modern, responsive web application for managing study tasks, tracking progress, and maintaining focus. Features email/password and Google OAuth authentication, real-time task management, progress tracking, and Pomodoro-style study sessions.

---

## ✨ Recent Improvements (v1.1)

### 🎨 UI/UX Enhancements
- ✅ Smooth CSS animations (fadeIn, slideIn) on all components
- ✅ Enhanced dark mode with improved color contrast
- ✅ Real-time task search with instant filtering
- ✅ Subject filtering with interactive badge buttons  
- ✅ Hover-reveal delete buttons for task management
- ✅ Form validation with visual feedback
- ✅ Mobile-first responsive design with bottom nav
- ✅ Better Google sign-in button styling

### 🆕 Features Added
- ✅ Search tasks by title
- ✅ Filter tasks by subject with "All" option
- ✅ Delete individual tasks
- ✅ Subject list auto-populated from tasks
- ✅ Improved form error messages
- ✅ Toast notifications for success/errors
- ✅ Onboarding success message with auto-redirect
- ✅ Offline-first architecture with localStorage fallback

---

## 🚀 Quick Start

### Browser App (Recommended)

```bash
cd Bridge/web
npm install
npm run dev
```

App runs at **http://localhost:5173**

**For production build:**
```bash
npm run build
npm run preview
```

### Firebase Setup (Optional)

Cloud sync requires Firebase configuration:

1. Create Firebase project: https://console.firebase.google.com
2. Enable **Authentication**:
   - Email/Password sign-in method
   - Google OAuth with support email
3. Create Firestore Database (production mode)
4. Register Web app and copy credentials
5. Create `web/.env.local`:
   ```env
   VITE_FIREBASE_API_KEY=your_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
6. Deploy Firestore rules:
   ```bash
   firebase deploy --only firestore:rules
   ```

---

## 📚 Features

### 🔐 Authentication
- Email/password registration with validation
- Firebase-managed passwords
- Email verification required
- Secure password reset flow
- Google OAuth sign-in
- Auto login persistence

### 📝 Task Management  
- Create tasks with title, subject, estimated time
- Mark tasks complete/incomplete
- Delete tasks individually
- Search tasks by name
- Filter by subject
- Real-time list updates
- Auto-save to localStorage

### ⏱️ Focus Sessions
- Customizable Pomodoro timer (default 25 min)
- Pause/resume controls
- Session completion tracking
- Distraction-free fullscreen modal

### 📊 Progress Tracking
- Daily completion percentage
- Weekly activity chart
- Subject progress bars
- Task completion statistics
- Study time estimation
- Streak tracking

### 🎨 User Experience
- Light/dark theme toggle
- Responsive mobile design
- Smooth animations
- Intuitive navigation
- Clean modern interface
- Zero external UI libraries

### ☁️ Storage
- **Cloud**: Firestore (when available)
- **Local**: Browser localStorage (automatic fallback)
- **Hybrid**: Seamless sync between modes
- Auto-retry cloud when connection restored

---

## 🏗️ Architecture

```
Bridge/
├── web/
│   ├── src/
│   │   ├── auth.jsx        # Login, signup, verification
│   │   ├── main.jsx        # App shell and all views
│   │   ├── styles.css      # All styling + animations
│   │   ├── firebase.js     # Firebase config
│   │   └── index.html      # Entry point
│   ├── package.json
│   ├── vite.config.js      # Build config
│   └── .env.local          # Credentials (not committed)
├── firestore.rules         # Cloud Firestore security rules
├── TEST_GUIDE.md          # Testing instructions
└── README.md              # This file
```

### App Views
- **Home**: Daily progress, task list, focus timer
- **Planner**: Weekly view, task management
- **Practice**: Interactive quizzes by subject
- **Progress**: Analytics and achievements

---

## 💾 Data Model

### Firestore Structure (Cloud)
```
/users/{uid}
  ├── name: string
  ├── email: string  
  ├── grade: string
  ├── onboardingCompleted: boolean
  ├── createdAt: timestamp
  └── /tasks/{taskId}
      ├── title: string
      ├── subject: string
      ├── estimatedMinutes: number
      ├── completed: boolean
      ├── createdAt: timestamp
      └── updatedAt: timestamp
```

### LocalStorage Structure (Offline)
```javascript
studybridge-tasks-{uid}    // Task array (JSON)
studybridge-ready-{uid}    // Onboarding flag
studybridge-dark           // Theme preference
```

---

## 🔒 Security

### Authentication
- Firebase handles all auth logic
- Email verification enforced
- Password minimum 8 characters
- Passwords never stored in app code
- Secure password reset via email

### Firestore Rules
```javascript
match /users/{userId} {
  allow read, write: if request.auth.uid == userId;
  match /tasks/{taskId} {
    allow read, write: if request.auth.uid == userId;
  }
}
```

---

## 🎨 Design

### Color System
```css
--blue: #195c78        /* Primary */
--orange: #b86a39      /* Accent */
--green: #55755d       /* Success */
--ink: #1e292d         /* Text */
--muted: #738083       /* Secondary text */
--paper: #fffefa       /* Background */
```

### Typography
- Headings: Manrope (500-800 weight)
- Body: DM Sans (400-700 weight)

### Animations
- **fadeIn**: Opacity + slide up over 0.3s
- **slideIn**: Slide from left over 0.3s
- **pulse**: Breathing effect for loading
- Smooth transitions on all interactions

---

## 🧪 Testing

See [TEST_GUIDE.md](TEST_GUIDE.md) for:
- Email signup flow
- Google sign-in testing
- Offline mode testing
- Task management testing
- Theme toggle testing

**Quick Test**: App works completely offline with localStorage fallback even without Firebase configured.

---

## 📦 Build & Deploy

### Production Build
```bash
npm run build        # Creates optimized dist/ folder
npm run preview      # Test production build locally
```

### Deployment
- **Vercel**: Git integration (recommended)
- **Netlify**: Drop in dist/ folder
- **Firebase Hosting**: `firebase deploy`
- **Any CDN**: Serve static files from `dist/`

### Build Stats
- Bundle size: ~750KB gzipped
- CSS: ~14KB gzipped  
- JS: ~761KB gzipped
- Tree-shaking enabled
- Minification included

---

## 🐛 Troubleshooting

### "Database '(default)' not found"
**Solution**: App uses localStorage. Create Firestore database or configure Firebase.

### Google sign-in blocked
**Solution**: Add domain to Firebase Console → Authentication → Authorized domains
(Note: localhost is pre-authorized)

### Tasks not syncing to cloud
**Solution**: App continues offline. Sync resumes when connection restored.

### Can't create account
**Solution**: Firebase must be configured. Without it, use offline mode or configure credentials.

---

## 🛠️ Technology Stack

| Layer | Tech |
|-------|------|
| **Frontend** | React 18 + Hooks |
| **Build** | Vite 8 |
| **Styling** | CSS3 + Variables |
| **Icons** | lucide-react |
| **Backend** | Firebase Auth + Firestore |
| **Storage** | localStorage |
| **Hosting** | Static (Vercel/Netlify/Firebase) |

---

## 📖 Documentation

- [TEST_GUIDE.md](TEST_GUIDE.md) - How to test features
- [firestore.rules](firestore.rules) - Cloud security rules
- Browser DevTools Console - Real-time errors and logs

---

## 🎓 About

**StudyBridge** helps students:
- Organize study tasks into focused sessions
- Track progress across subjects
- Build consistent study habits
- Stay motivated with clear goals
- Maintain focus during study sessions

From overwhelmed to on track. One focused session at a time.

---

## 📞 Support

For issues:
1. Check browser console (F12) for errors
2. Verify Firebase `.env.local` configuration
3. Test offline mode (should work without Firebase)
4. Review [TEST_GUIDE.md](TEST_GUIDE.md)

---

**Latest Update**: August 29, 2026  
**Version**: 1.1.0

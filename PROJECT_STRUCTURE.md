# StudySphere — Project Folder Structure

This document defines the exact folder structure and the responsibility of every directory and core file across `client/` and `server/`.

## Root Directory
```text
GrowTOgether/
├── client/                     # React + Vite + Tailwind CSS frontend
├── server/                     # Node.js + Express + MongoDB + Socket.IO backend
├── README.md                   # Project overview, setup, and run instructions
├── PROJECT_STRUCTURE.md        # Complete directory & file responsibility map
├── ARCHITECTURE.md             # System, frontend, backend, and socket architecture
├── DATABASE_SCHEMA.md          # MongoDB collections, indexes, and relationships
├── API_DOCUMENTATION.md        # REST API endpoints, payloads, and status codes
├── UI_DESIGN_SYSTEM.md         # Color tokens, typography, layouts, accessibility
├── DEVELOPMENT_ROADMAP.md      # Phase-by-phase build status and milestones
├── CHANGELOG.md                # Versioned record of implemented features
└── TESTING_CHECKLIST.md        # Functional, API, security, and UI test verification
```

---

## Frontend Structure (`client/`)
```text
client/
├── public/                     # Static public assets & favicon
├── src/
│   ├── app/                    # App-level providers (Redux, Router, Theme, Socket)
│   ├── assets/                 # Local SVG illustrations & brand marks
│   ├── components/
│   │   ├── common/             # Shared domain-agnostic widgets (BrandLogo, ConfirmModal, Pagination, SearchBar)
│   │   ├── layout/             # AppShell, Sidebar, Topbar, MobileNav, PublicNavbar, Footer
│   │   ├── ui/                 # Design-system primitives (Button, Input, Card, Badge, Modal, Tabs, Avatar, Select)
│   │   ├── forms/              # Reusable form wrappers & validated field components
│   │   └── feedback/           # Skeleton, EmptyState, ErrorState, ToastContainer, Spinner
│   ├── features/               # Feature-sliced UI components & local helpers
│   │   ├── auth/               # Login, Register, Forgot/Reset Password, Email Verification
│   │   ├── dashboard/          # Student KPI summary, recent notes, study streak, quick actions
│   │   ├── profile/            # Public & editable student profile, badges, follow list
│   │   ├── notes/              # NoteCard, UploadNoteModal, NoteFilters, NoteDetail, Ratings, Comments
│   │   ├── bookmarks/          # Saved notes & custom NoteFolders manager
│   │   ├── reader/             # In-browser PDF viewer, page nav, zoom, search, bookmarks, annotations
│   │   ├── chat/               # Conversation list, MessageThread, TypingIndicator, FileShare
│   │   ├── groups/             # Study communities, announcements, discussions, events, member management
│   │   ├── community/          # Peer discovery, Smart Study Match, Focus Rooms
│   │   ├── doubts/             # Q&A feed, AskQuestionModal, AnswerThread, upvote/accept
│   │   ├── quizzes/            # Quiz builder, timed quiz runner, negative marking, analytics, challenge
│   │   ├── ai-assistant/       # AI summarizer, doubt solver, MCQ/flashcard generator, doc chat, study planner
│   │   ├── flashcards/         # Interactive flip-card decks & spaced-review progress
│   │   ├── planner/            # Pomodoro timer, task manager, calendar/exam countdown, daily goals
│   │   ├── notifications/      # Notification dropdown, full feed, preferences
│   │   ├── leaderboard/        # XP rankings, top contributors, quiz masters
│   │   └── admin/              # Moderation queues, user/role management, subjects/universities, audit logs
│   ├── hooks/                  # Custom hooks (useDebounce, useTheme, useSocket, useAuth)
│   ├── layouts/                # PublicLayout, AppLayout, ReaderLayout, AdminLayout
│   ├── pages/                  # Route-level page components composing feature modules
│   ├── routes/                 # AppRouter, ProtectedRoute, AdminRoute
│   ├── services/               # Axios instance with refresh interceptor + domain API modules
│   ├── store/                  # Redux Toolkit store configuration
│   │   └── slices/             # authSlice, uiSlice, notificationsSlice, chatSlice
│   ├── utils/                  # Formatters, date helpers, error extractors, role helpers
│   ├── constants/              # Navigation items, academic semesters, file limits, badge definitions
│   ├── styles/                 # Tailwind CSS entry & CSS custom properties for light/dark themes
│   ├── validations/            # Zod schemas mirroring backend validation rules
│   ├── App.jsx                 # Root component wiring providers and router
│   └── main.jsx                # Vite entry point
├── index.html
├── package.json
└── vite.config.js
```

---

## Backend Structure (`server/`)
```text
server/
├── src/
│   ├── config/                 # env.js, db.js, cors.js, logger.js, socket.js
│   ├── constants/              # roles.js, permissions.js, statusCodes.js, gamification.js
│   ├── models/                 # Mongoose schemas (Users, Profiles, Notes, NoteFolders, Bookmarks, Ratings, Comments, Conversations, Messages, Groups, GroupMembers, Questions, Answers, Quizzes, QuizQuestions, QuizAttempts, Notifications, StudyTasks, StudySessions, Achievements, Reports, Subjects, Universities, AuditLogs, FlashcardDecks, RefreshTokens)
│   ├── controllers/            # Thin HTTP request/response handlers delegating to services
│   ├── services/               # Pure business logic & database orchestration
│   ├── routes/                 # Express v5 REST routers mounted under /api/v1
│   ├── middlewares/            # authMiddleware, roleMiddleware, validateMiddleware, uploadMiddleware, errorMiddleware, rateLimitMiddleware
│   ├── validators/             # Zod schemas for request body/query/params validation
│   ├── utils/                  # ApiError, ApiResponse, asyncHandler, pagination, tokenUtils, textExtractor
│   ├── helpers/                # xpHelper, slugHelper, sanitizeHelper
│   ├── sockets/                # Socket.IO auth middleware, chatHandlers, presenceHandlers, focusRoomHandlers
│   ├── jobs/                   # Background/async helpers (PDF text extraction, streak checks)
│   ├── templates/              # Email HTML templates (verification, password reset, study reminder)
│   ├── integrations/
│   │   ├── ai/                 # Reusable LLM provider service + grounded fallback engine
│   │   ├── email/              # Nodemailer transport + console fallback in dev
│   │   └── storage/            # Local disk + optional Cloudinary/S3 abstraction
│   ├── app.js                  # Express app configuration, security headers, routes, error handlers
│   └── server.js               # HTTP + Socket.IO server bootstrap & DB connection
├── tests/                      # Vitest / Supertest API & integration test suite
├── uploads/                    # Local uploaded files & thumbnails (gitignored)
├── .env.example                # Documented environment variable template
└── package.json
```

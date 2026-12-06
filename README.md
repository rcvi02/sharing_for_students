# StudySphere — Academic OS

> **Learn Together. Share Knowledge. Grow Together.**

StudySphere is a full-stack **MERN + Socket.IO** student learning, universal notes-sharing, real-time collaboration, and AI-powered educational SaaS platform designed for both desktop and mobile web-app experiences.

---

## Key Features

### 1. Universal Notes Library & Multi-Format Reader
- **Universal File Uploads**: Supports `PDF`, `DOC`, `DOCX`, `PPT`, `PPTX`, `XLS`, `XLSX`, `CSV`, `TXT`, `MD`, code files (`PY`, `JS`, `TS`, `JAVA`, `CPP`, `IPYNB`, `JSON`), images (`PNG`, `JPG`, `WEBP`, `GIF`, `SVG`), archives (`ZIP`, `RAR`), and `MP3`/`MP4` media up to 50MB.
- **Full-Text Search & Dynamic Facets**: Extracts searchable text from PDFs, text, CSV, and code files. Filter dropdowns (`GET /api/v1/notes/facets`) automatically adapt to real subjects and semesters uploaded by students.
- **In-Browser Reader**: Zoom, page navigation, personal annotations, reading progress sync, ratings, comments, and multi-channel sharing (Copy Link, Native Mobile Share, or Send to Classmate in Chat).
- **Personal Library & Study Folders**: Bookmark notes and organize them into custom folders (`All Saved`, move between folders, delete folders safely).

### 2. WhatsApp-Grade Real-Time Chat & Notifications
- **Real-Time Messaging (`Socket.IO`)**: One-to-one and group chats with online presence, typing indicators, and live **Single Check (`✓`) → Blue Double Check + `Seen` (`✓✓ Seen`)** read receipts.
- **Voice Notes & Media**: Record voice messages directly in the browser (`MediaRecorder`) with a custom waveform player (`1x / 1.5x / 2x` speed toggle), share images with inline previews, and share files.
- **Full Message Controls**: Reply to messages, live shared emoji reactions (`👍`, `❤️`, `🔥`, `🎉`), **Delete for Me**, **Delete for Everyone**, and **Clear Full Chat History**.
- **In-App & Mobile/Browser Push Notifications**: Real-time Socket.IO `notification:new` alerts with optional Web Notification API push alerts.

### 3. Academic Collaboration & Unique SaaS Tools
- **Study Communities**: Create/join groups with announcements, scheduled study events, member roles, and one-click Group Chat.
- **Doubt Solving Q&A**: Ask questions, upvote/downvote answers, and mark accepted solutions (+XP).
- **Virtual Focus Rooms**: Live Pomodoro study rooms with shared peer accountability.
- **Collaborative Notes**: Real-time co-authored Markdown study guides with Socket.IO live sync (`collab:edit`) and version tracking.
- **Exam Preparation Mode & Knowledge Graph**: Unified subject cockpit bundling notes, PYQs, quizzes, and tasks, plus a live subject-topic relationship map.
- **Peer Mentorship & Academic Portfolio**: Connect with high-XP mentors and view verified student portfolios.

### 4. Assessment, Productivity & AI Study Assistant
- **Quizzes & Weak Topic Radar**: Multi-question quiz builder, timed attempts with negative marking, instant explanations, score history, and subject accuracy charts (`Recharts`).
- **3D Flip Flashcards**: Multi-card deck builder with interactive 3D flip animations and mastery progress bars.
- **Study Planner & Pomodoro**: Task manager, exam countdowns, and focus session logging.
- **AI Study Assistant**: Summarizer, step-by-step doubt solver, MCQ generator (save directly as a Quiz), flashcard generator (save directly as a Deck), study planner, and grounded Document Chat.
- **Admin Operations Console**: Real-time platform analytics, user role & suspension controls, report moderation, taxonomy management, and immutable audit logs.

---

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS, Redux Toolkit, React Router DOM, Axios, React Hook Form, Zod, Lucide React, Framer Motion, Recharts, Socket.IO Client
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, Socket.IO, JWT + Rotating Refresh Tokens, bcryptjs, Multer, Zod, Helmet, Rate Limiting, `pdf-parse`, Nodemailer

---

## Quick Start

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

### 3. Pre-Filled Testing Sandbox
Open `/login` and click **Demo Student** or **Demo Admin** under **Temporary Testing Sandbox (Pre-Filled Data)** to sign in with pre-populated notes, quizzes, folders, chats, and analytics.

### 4. Running Tests & Production Build
```bash
# Backend integration tests (Vitest + Supertest + MongoDB Memory Server)
cd server
npm test

# Frontend production build
cd client
npm run build
```

---

## Documentation
- [Project Structure](./PROJECT_STRUCTURE.md)
- [Architecture](./ARCHITECTURE.md)
- [Database Schema](./DATABASE_SCHEMA.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [UI Design System](./UI_DESIGN_SYSTEM.md)
- [Development Roadmap](./DEVELOPMENT_ROADMAP.md)
- [Changelog](./CHANGELOG.md)
- [Testing Checklist](./TESTING_CHECKLIST.md)

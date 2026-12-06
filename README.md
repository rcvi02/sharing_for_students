<div align="center">

# StudySphere — Academic OS

### *Learn Together. Share Knowledge. Grow Together.*

A full-stack **MERN + Socket.IO** student learning, universal notes-sharing, real-time collaboration, and AI-powered educational SaaS platform built for desktop and mobile.

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)

</div>

---

## Why StudySphere?

University students juggle Google Drive folders, WhatsApp groups, Quizlet decks, PDF readers, and AI chatbots across half a dozen tabs. **StudySphere** unifies them into one calm, fast, mobile-ready **Academic OS**:

| Pillar | What You Get |
| :--- | :--- |
| **Universal Notes & PYQs** | Upload **PDF, DOCX, PPTX, XLSX, TXT, MD, Code (`PY/JS/CPP/IPYNB`), Images, Audio, Video & ZIP** (up to 50MB) with full-text search & dynamic subject facets. |
| **Multi-Format Reader + AI** | Read PDFs, code, and media inline with zoom, page bookmarks, personal annotations, and grounded **AI Document Chat**. |
| **WhatsApp-Grade Real-Time Chat** | Text, **Browser Voice Notes** (custom waveform player + `1x/1.5x/2x`), inline images, live emoji reactions, reply quotes, **Delete for Me / Everyone**, **Clear Chat**, unseen counts, and **`✓` → `✓✓ Seen`** read receipts. |
| **Collaborative Study Tools** | **Live Co-Edited Markdown Docs**, **Virtual Pomodoro Focus Rooms**, **Study Communities** with events & group chat, **Doubt Solving Q&A**, and **Peer Mentorship**. |
| **Assessment & Gamification** | **Multi-Question Quizzes** with negative marking & **Weak Topic Radar**, **3D Flip Flashcards**, **Study Planner**, **Knowledge Graph**, **Academic XP**, and **Leaderboard**. |
| **Admin Operations Console** | Real-time platform analytics (`Recharts`), role & user management, report moderation, taxonomy controls, and immutable audit logs. |

---

## System Architecture

```mermaid
flowchart LR
  Client["React 19 + Vite + Redux Toolkit + Tailwind CSS"]
  API["Express REST API (/api/v1)"]
  Socket["Socket.IO Real-Time Server"]
  DB[("MongoDB + Mongoose (26+ Collections)")]
  AI["Pluggable AI Service + Grounded Extractor"]
  Storage["Multer File Storage (/uploads)"]

  Client <-->|"Axios + JWT Refresh Rotation"| API
  Client <-->|"WebSockets (Chat, Presence, Co-Editing, Push Alerts)"| Socket
  API <--> DB
  Socket <--> DB
  API <--> AI
  API <--> Storage
```

---

## Quick Start (Local Setup)

### Prerequisites
- **Node.js** `18+` (tested on `v24.16.0`)
- **MongoDB** running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone https://github.com/rcvi02/sharing_for_students.git
cd sharing_for_students
```

### 2. Configure & Start the Backend (`server/`)
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
> Backend runs on **`http://localhost:5000`** (`GET /api/v1/health`).

### 3. Configure & Start the Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
> Frontend runs on **`http://localhost:5173`**.

---

## Instant Testing Sandbox (Pre-Filled Data)

Want to see every module populated right away?

1. Navigate to **`/login`**
2. Click **Demo Student** or **Demo Admin** under **Temporary Testing Sandbox (Pre-Filled Data)**
3. Explore pre-seeded notes, PYQs, folders, quizzes, Weak Topic Radar charts, 3D flashcards, communities, real-time chat, and notifications in one click.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Demo Student** | `student@studysphere.edu` | `Password123` |
| **Demo Admin** | `admin@studysphere.edu` | `Admin123!` |

---

## Verification & Testing

```bash
# Run backend API & RBAC integration tests (Vitest + Supertest + MongoDB Memory Server)
cd server
npm test

# Build code-split frontend production bundle
cd client
npm run build
```

---

## Project Documentation

| Document | Description |
| :--- | :--- |
| [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) | Complete `client/` and `server/` directory & file responsibility map |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System, MVC + Service layering, Socket.IO, and security architecture |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | MongoDB collections, indexes, and embedding vs. referencing decisions |
| [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) | Complete `/api/v1` REST API endpoints and response envelopes |
| [UI_DESIGN_SYSTEM.md](./UI_DESIGN_SYSTEM.md) | Light/Dark color tokens, typography, spacing, and accessibility standards |
| [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) | Stage-by-stage implementation status |
| [TESTING_CHECKLIST.md](./TESTING_CHECKLIST.md) | Verified functional, security, and build checks |

---

<div align="center">

Built with ❤️ for students everywhere • **StudySphere**

</div>

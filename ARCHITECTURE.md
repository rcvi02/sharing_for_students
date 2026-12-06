# StudySphere — System & Application Architecture

## 1. High-Level Architecture
StudySphere follows a decoupled **MERN + Socket.IO** client-server architecture:
- **Client (`client/`)**: Single Page Application built with React 19, Vite, Tailwind CSS, Redux Toolkit, React Router DOM, React Hook Form + Zod, Lucide React, Framer Motion, and Recharts.
- **Server (`server/`)**: Modular Node.js + Express REST API (`/api/v1`) paired with a Socket.IO real-time server sharing JWT authentication.
- **Database**: MongoDB with Mongoose ODM, structured across 25+ normalized collections with compound and text indexes.
- **Integrations**:
  - **Storage**: Pluggable storage service supporting local disk (`/uploads`) by default and Cloudinary/S3 when credentials are configured.
  - **AI Service Layer**: Pluggable LLM adapter supporting OpenAI/Gemini-compatible APIs with deterministic grounded extraction fallback (via `pdf-parse` text extraction) so AI features work reliably even without an external API key in local/test environments.
  - **Email Service**: Nodemailer SMTP transport with safe dev logging fallback when SMTP is not configured.

---

## 2. Backend Layering (Strict Separation of Concerns)
1. **Routes (`src/routes/`)**: Map HTTP verbs & URLs to middleware chains and controllers.
2. **Middlewares (`src/middlewares/`)**:
   - `authMiddleware`: Verifies Bearer JWT access token, attaches `req.user`, rejects blocked/inactive accounts.
   - `roleMiddleware`: Enforces RBAC (`student`, `mentor`, `moderator`, `admin`).
   - `validateMiddleware`: Validates `req.body`, `req.query`, `req.params` using Zod schemas.
   - `uploadMiddleware`: Multer file filter (PDF, DOCX, PPTX, PNG, JPG, WEBP) with strict MIME & size validation.
   - `errorMiddleware`: Converts operational `ApiError`, Mongoose validation/duplicate errors, and Multer errors into the standard JSON error envelope.
3. **Controllers (`src/controllers/`)**: Parse validated inputs, invoke services, return `ApiResponse` (`{ success, message, data, pagination }`). Zero direct Mongoose queries in controllers.
4. **Services (`src/services/`)**: Encapsulate all business rules, transactions/updates, XP awards, audit logging, and Mongoose queries.
5. **Models (`src/models/`)**: Define schemas, field validations, virtuals, and indexes.

---

## 3. Frontend Architecture
- **Feature-Sliced Organization**: Each domain (`notes`, `reader`, `chat`, `groups`, `doubts`, `quizzes`, `ai-assistant`, `flashcards`, `planner`, `admin`) owns its UI components while sharing `components/ui`, `components/common`, `components/feedback`, and `services/api.js`.
- **Centralized API Client (`services/api.js`)**: Axios instance with `withCredentials: true`, automatic access token injection, and single-flight refresh token rotation on `401 Unauthorized`.
- **State Management**:
  - **Redux Toolkit**: `authSlice` (session, user, profile), `uiSlice` (theme, sidebar state, command palette), `notificationsSlice` (unread count & live items), `chatSlice` (active conversations, online users, typing indicators).
  - **Local State**: Form inputs, modal visibility, pagination filters, PDF reader zoom/page state.

---

## 4. Real-Time Socket.IO Architecture
- **Authentication**: Socket handshake verifies JWT access token from `socket.handshake.auth.token` and joins personal room `user:<userId>`.
- **Presence**: Tracks active socket connections per user, broadcasting `presence:update` (`online`/`offline`).
- **Events**:
  - `conversation:join` / `conversation:leave`
  - `message:send` / `message:new` / `message:edit` / `message:delete` / `message:react` / `message:read`
  - `typing:start` / `typing:stop`
  - `focus:join` / `focus:leave` / `focus:timer` (virtual Focus Rooms)
  - `notification:new` (server-emitted real-time alerts)

---

## 5. Security Architecture
- **Password Hashing**: `bcryptjs` (cost factor 12).
- **JWT + Refresh Token Rotation**: Short-lived access tokens (15m) + rotating refresh tokens stored hashed in `RefreshTokens` collection and delivered via `HttpOnly`, `SameSite=Lax` cookies (plus JSON fallback for API clients). Reuse of a revoked refresh token invalidates the token family.
- **HTTP Hardening**: `helmet` security headers, strict CORS allowlist, `express-rate-limit` on auth/AI/write endpoints, NoSQL injection sanitization (`$where`/`$` key stripping), and XSS-safe output encoding.
- **Private File Access**: Private notes are never served via unauthenticated static paths; download/read endpoints verify ownership or public visibility before streaming.
- **Audit Logging**: Admin actions, role changes, moderation decisions, and report resolutions are recorded in `AuditLogs`.

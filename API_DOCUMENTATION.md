# StudySphere — REST API Documentation

Base URL: `/api/v1`

## Standard Response Envelope
Success:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {},
  "pagination": null
}
```
Error:
```json
{
  "success": false,
  "message": "Meaningful error message",
  "errors": []
}
```

---

## Endpoint Modules

### 1. Auth (`/auth`)
- `POST /auth/register` — Register student account & issue verification token
- `POST /auth/login` — Authenticate with email/password, return access token + HttpOnly refresh cookie
- `POST /auth/logout` — Revoke refresh token & clear cookie
- `POST /auth/refresh` — Rotate refresh token & issue new access token
- `POST /auth/verify-email` — Verify email with token
- `POST /auth/forgot-password` — Request password reset token
- `POST /auth/reset-password` — Reset password with token
- `POST /auth/google` — Verify Google OAuth credential & sign in / register
- `GET /auth/me` — Get current authenticated user + profile summary

### 2. Profiles (`/profiles`)
- `GET /profiles/me` — Get own profile
- `PUT /profiles/me` — Update profile details, academic info, social links
- `GET /profiles/:userId` — View public student profile + uploaded notes + badges
- `POST /profiles/:userId/follow` — Toggle follow/unfollow student
- `GET /profiles/match` — Smart Study Match (students with overlapping subjects/goals)

### 3. Notes & Discovery (`/notes`)
- `GET /notes` — Search & filter notes (`q`, `subject`, `university`, `branch`, `semester`, `isPyq`, `sort=latest|trending|downloads|rating`, `page`, `limit`)
- `GET /notes/suggestions` — Autocomplete search suggestions
- `GET /notes/recommendations` — Personalized note recommendations
- `GET /notes/mine` — Authenticated user's uploaded notes (including private)
- `POST /notes` — Upload note (`multipart/form-data`) with PDF/DOCX/PPTX/image
- `GET /notes/:id` — Get note details & increment view count
- `PUT /notes/:id` — Update note metadata or replace file (owner only)
- `DELETE /notes/:id` — Delete note (owner or admin)
- `GET /notes/:id/download` — Download/stream file (enforces private access check)
- `POST /notes/:id/rate` — Submit or update 1–5 rating & review
- `GET /notes/:id/comments` — Paginated comments
- `POST /notes/:id/comments` — Add comment or reply

### 4. Bookmarks & Reader (`/bookmarks`)
- `GET /bookmarks` — List saved notes & folders
- `POST /bookmarks/folders` — Create NoteFolder
- `POST /bookmarks/:noteId` — Toggle bookmark
- `PUT /bookmarks/:noteId/reader` — Save reading progress (`lastPage`, `bookmarkedPages`, `annotations`)

### 5. Real-Time Chat (`/chat`)
- `GET /chat/conversations` — List user's conversations
- `POST /chat/conversations` — Start 1:1 or group conversation
- `GET /chat/conversations/:id/messages` — Paginated messages & search
- `POST /chat/conversations/:id/messages` — Send message (with optional file/reply)
- `PATCH /chat/messages/:id` — Edit own message
- `DELETE /chat/messages/:id` — Soft-delete own message
- `POST /chat/conversations/:id/block` — Block/unblock user in DM

### 6. Study Communities (`/groups`)
- `GET /groups` — Discover public communities
- `POST /groups` — Create community
- `GET /groups/:id` — Community details, announcements, events, challenges
- `POST /groups/:id/join` — Join or leave community
- `POST /groups/:id/announcements` — Post announcement (owner/admin/mod)
- `POST /groups/:id/events` — Create group study event

### 7. Doubt Solving (`/doubts`)
- `GET /doubts` — List/search questions with subject filter
- `POST /doubts` — Ask academic question
- `GET /doubts/:id` — Question detail + answers
- `POST /doubts/:id/answers` — Post answer
- `POST /doubts/:id/answers/:answerId/vote` — Upvote/downvote answer
- `POST /doubts/:id/answers/:answerId/accept` — Mark accepted answer (question author)

### 8. Quizzes & Flashcards (`/quizzes`, `/flashcards`)
- `GET /quizzes` — List published quizzes
- `POST /quizzes` — Create quiz with MCQs
- `GET /quizzes/:id` — Get quiz (strips correct answers before submission)
- `POST /quizzes/:id/attempt` — Submit attempt, compute score/negative marking/analytics
- `GET /quizzes/attempts/me` — Personal score history & weak topic detector
- `GET /flashcards` / `POST /flashcards` / `PATCH /flashcards/:id` — Manage & study flashcard decks

### 9. Study Productivity (`/planner`)
- `GET /planner/tasks` / `POST /planner/tasks` / `PATCH /planner/tasks/:id` / `DELETE /planner/tasks/:id`
- `GET /planner/sessions` / `POST /planner/sessions` — Pomodoro & Focus Room logs + weekly stats

### 10. AI Study Assistant (`/ai`)
- `POST /ai/summarize` — Summarize note text or PDF content
- `POST /ai/doubt` — Solve academic doubt step-by-step
- `POST /ai/generate-mcqs` — Generate practice MCQs from topic or note
- `POST /ai/generate-flashcards` — Generate flashcards from topic or note
- `POST /ai/explain` — Explain concept at chosen depth
- `POST /ai/translate` — Translate study notes
- `POST /ai/study-plan` — Generate personalized study schedule
- `POST /ai/doc-chat` — Grounded Q&A over an uploaded note's extracted text

### 11. Gamification, Notifications & Admin
- `GET /leaderboard` — XP & quiz master rankings
- `GET /notifications` / `PATCH /notifications/read-all`
- `POST /reports` — Submit content/user report
- `GET /admin/analytics` — Real platform metrics & growth charts
- `GET /admin/users` / `PATCH /admin/users/:id` — User & role management + block/unblock
- `GET /admin/reports` / `PATCH /admin/reports/:id` — Moderation queue
- `GET /admin/audit-logs` — Immutable admin audit trail
- `GET /admin/taxonomy` / `POST /admin/subjects` / `POST /admin/universities`

# StudySphere — Testing Checklist

## Automated & Build Verification
- [x] **Foundation**: `GET /api/v1/health` returns 200; Vite production build (`npm run build`) succeeds with 0 errors
- [x] **Auth & Security**: Register, login, refresh token rotation + reuse detection, RBAC enforcement (`403` on student accessing `/api/v1/admin/analytics`) verified in `server/tests/api.test.js`
- [x] **Profiles**: Profile update, follow/unfollow, Smart Study Match verified in `server/tests/api.test.js`
- [x] **Notes & Reader**: Upload PDF/image, search/filter, private note `403` access control, ratings, comments, bookmarks & reader progress verified in `server/tests/api.test.js`
- [x] **Community & Chat**: Study groups create/join, Doubt Q&A + accept answer, Chat conversation + messaging verified in `server/tests/api.test.js`
- [x] **Quizzes, Planner & AI**: Quiz creation, attempt with negative marking, AI summarization, and task creation verified in `server/tests/api.test.js`
- [x] **Admin Panel**: Platform analytics aggregation, subject taxonomy creation, and audit log recording verified in `server/tests/api.test.js`

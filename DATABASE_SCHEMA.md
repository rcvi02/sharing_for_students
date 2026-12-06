# StudySphere — Database Schema & Architecture

## 1. Embedding vs. Referencing Strategy
- **Referencing (`ObjectId` + indexes)** is used for unbounded or shared collections:
  - `Messages` -> `Conversations` (never embed unlimited messages inside a conversation document)
  - `Comments` & `Ratings` -> `Notes` (prevents 16MB document bloat and supports pagination)
  - `Notifications` -> `Users` (supports independent read/archive/pagination queries)
  - `Answers` -> `Questions` (supports independent voting, sorting, and pagination)
  - `GroupMembers` -> `Groups` & `Users` (clean role/ban/membership queries)
  - `QuizQuestions` & `QuizAttempts` -> `Quizzes` (supports randomized sampling & per-attempt analytics)
- **Embedding** is used strictly for bounded, cohesive subdocuments:
  - `Users.notificationPreferences`
  - `Profiles.socialLinks` & `Profiles.badges`
  - `Bookmarks.annotations` (bounded per-user-per-note reading highlights/page notes)
  - `QuizAttempts.answers` (fixed to the number of questions in one quiz attempt)

---

## 2. Core Collections (25+ Collections)
1. **Users**: `name`, `email` (unique), `passwordHash`, `googleId`, `role` (`student|mentor|moderator|admin`), `isVerified`, `isBlocked`, `xp`, `streakCount`, `lastActiveDate`, `notificationPreferences`.
2. **RefreshTokens**: `userId` (ref Users), `tokenHash`, `familyId`, `expiresAt`, `revokedAt`.
3. **Profiles**: `userId` (unique ref Users), `avatarUrl`, `coverUrl`, `university`, `college`, `course`, `branch`, `semester`, `interests[]`, `bio`, `socialLinks{}`, `followersCount`, `followingCount`, `followers[]`, `following[]`, `badges[]`.
4. **Notes**: `authorId` (ref Users), `title`, `description`, `subject`, `topic`, `university`, `branch`, `semester`, `unit`, `tags[]`, `fileUrl`, `fileName`, `fileType` (`pdf|docx|pptx|image`), `fileSize`, `thumbnailUrl`, `extractedText`, `visibility` (`public|private`), `isPyq`, `moderationStatus` (`approved|pending|removed`), `viewCount`, `downloadCount`, `averageRating`, `ratingsCount`, `qualityScore`. Text index on `(title, description, subject, topic, tags, extractedText)`.
5. **NoteFolders**: `userId`, `name`, `color`, `description`.
6. **Bookmarks**: `userId`, `noteId`, `folderId`, `lastPage`, `bookmarkedPages[]`, `annotations[]` (`{ page, text, note, color }`). Unique compound index `(userId, noteId)`.
7. **Ratings**: `userId`, `noteId`, `score` (1–5), `review`. Unique compound index `(userId, noteId)`.
8. **Comments**: `noteId`, `userId`, `parentId`, `content`, `isEdited`.
9. **Conversations**: `type` (`direct|group`), `name`, `participants[]` (ref Users), `lastMessageAt`, `lastMessagePreview`, `blockedBy[]`.
10. **Messages**: `conversationId`, `senderId`, `content`, `attachments[]`, `replyToId`, `reactions[]` (`{ emoji, userId }`), `readBy[]`, `isEdited`, `isDeleted`.
11. **Groups**: `name`, `slug` (unique), `description`, `subject`, `university`, `visibility` (`public|private`), `coverUrl`, `creatorId`, `membersCount`, `announcements[]`, `events[]`, `challenges[]`.
12. **GroupMembers**: `groupId`, `userId`, `role` (`owner|admin|moderator|member`), `status` (`active|pending|banned`). Unique `(groupId, userId)`.
13. **Questions**: `authorId`, `title`, `body`, `subject`, `tags[]`, `images[]`, `followers[]`, `acceptedAnswerId`, `viewsCount`, `answersCount`.
14. **Answers**: `questionId`, `authorId`, `body`, `upvotes[]`, `downvotes[]`, `replies[]` (`{ userId, body, createdAt }`), `isAccepted`.
15. **Quizzes**: `creatorId`, `title`, `description`, `subject`, `semester`, `durationMinutes`, `negativeMarking`, `isPublished`, `questionsCount`, `attemptsCount`.
16. **QuizQuestions**: `quizId`, `prompt`, `options[]`, `correctIndex`, `explanation`, `marks`.
17. **QuizAttempts**: `quizId`, `userId`, `answers[]`, `score`, `maxScore`, `accuracy`, `timeTakenSeconds`, `challengedBy`.
18. **FlashcardDecks**: `userId`, `title`, `subject`, `visibility`, `cards[]` (`{ front, back, masteryLevel }`).
19. **Notifications**: `userId`, `type`, `title`, `message`, `link`, `isRead`, `metadata`.
20. **StudyTasks**: `userId`, `title`, `subject`, `dueDate`, `priority` (`low|medium|high`), `status` (`todo|in_progress|done`), `isExam`, `revisionCount`.
21. **StudySessions**: `userId`, `mode` (`pomodoro|deep_work|focus_room`), `durationMinutes`, `subject`, `completedAt`.
22. **Achievements**: `code` (unique), `title`, `description`, `icon`, `xpReward`, `criteria`.
23. **Reports**: `reporterId`, `targetType` (`note|question|answer|comment|conversation|user|group`), `targetId`, `reason`, `details`, `status` (`open|reviewed|resolved|dismissed`), `resolvedBy`.
24. **Subjects**: `name`, `code`, `branch`, `semester`, `isActive`.
25. **Universities**: `name`, `shortName`, `location`, `isVerified`.
26. **AuditLogs**: `actorId`, `action`, `targetType`, `targetId`, `details`, `ipAddress`.

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import User from '../src/models/User.js';

let mongoServer;
let studentToken;
let studentId;
let secondStudentToken;
let secondStudentId;
let adminToken;
let createdNoteId;
let privateNoteId;
let createdQuestionId;
let createdAnswerId;
let createdQuizId;
let createdQuestionQuizId;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri());
});

afterAll(async () => {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('StudySphere API Integration Suite', () => {
  it('GET /api/v1/health returns 200', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('registers, logs in, and rotates refresh tokens', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@studysphere.edu',
      password: 'Password123',
      university: 'MIT',
      branch: 'Computer Science',
      semester: '5',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.accessToken).toBeTruthy();
    studentToken = reg.body.data.accessToken;
    studentId = reg.body.data.user.id;
    const firstRefresh = reg.body.data.refreshToken;

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: firstRefresh });
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();

    // Reuse of already-rotated refresh token must fail
    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: firstRefresh });
    expect(reuseRes.status).toBe(401);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'aarav@studysphere.edu',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    studentToken = loginRes.body.data.accessToken;

    const reg2 = await request(app).post('/api/v1/auth/register').send({
      name: 'Meera Patel',
      email: 'meera@studysphere.edu',
      password: 'Password123',
      branch: 'Computer Science',
      semester: '5',
    });
    secondStudentToken = reg2.body.data.accessToken;
    secondStudentId = reg2.body.data.user.id;
  });

  it('updates profile and supports follow + study match', async () => {
    const updateRes = await request(app)
      .put('/api/v1/profiles/me')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ bio: 'ML & Systems enthusiast', interests: ['Algorithms', 'Operating Systems'] });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.profile.bio).toBe('ML & Systems enthusiast');

    const followRes = await request(app)
      .post(`/api/v1/profiles/${secondStudentId}/follow`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(followRes.status).toBe(200);
    expect(followRes.body.data.following).toBe(true);

    const matchRes = await request(app)
      .get('/api/v1/profiles/match')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(matchRes.status).toBe(200);
    expect(matchRes.body.data.matches.length).toBeGreaterThan(0);
  });

  it('uploads notes, enforces private access, rates, comments, and bookmarks', async () => {
    const uploadPublic = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${studentToken}`)
      .field('title', 'Operating Systems Unit 1 Notes')
      .field('description', 'Comprehensive summary of process scheduling and deadlocks.')
      .field('subject', 'Operating Systems')
      .field('semester', '5')
      .field('visibility', 'public')
      .field('tags', 'os,scheduling,deadlocks')
      .attach('file', Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n'), {
        filename: 'os-notes.pdf',
        contentType: 'application/pdf',
      });
    expect(uploadPublic.status).toBe(201);
    createdNoteId = uploadPublic.body.data.note._id;

    const uploadPrivate = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${studentToken}`)
      .field('title', 'Private Exam Cheat Sheet')
      .field('subject', 'Algorithms')
      .field('visibility', 'private')
      .attach('file', Buffer.from('89504e47', 'hex'), {
        filename: 'private.png',
        contentType: 'image/png',
      });
    expect(uploadPrivate.status).toBe(201);
    privateNoteId = uploadPrivate.body.data.note._id;

    const deniedPrivate = await request(app)
      .get(`/api/v1/notes/${privateNoteId}`)
      .set('Authorization', `Bearer ${secondStudentToken}`);
    expect(deniedPrivate.status).toBe(403);

    const searchRes = await request(app).get('/api/v1/notes?q=Operating');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.notes.length).toBe(1);

    const rateRes = await request(app)
      .post(`/api/v1/notes/${createdNoteId}/rate`)
      .set('Authorization', `Bearer ${secondStudentToken}`)
      .send({ score: 5, review: 'Very clear explanation!' });
    expect(rateRes.status).toBe(200);
    expect(rateRes.body.data.averageRating).toBe(5);

    const commentRes = await request(app)
      .post(`/api/v1/notes/${createdNoteId}/comments`)
      .set('Authorization', `Bearer ${secondStudentToken}`)
      .send({ content: 'Thanks for sharing!' });
    expect(commentRes.status).toBe(201);

    const readerRes = await request(app)
      .put(`/api/v1/bookmarks/${createdNoteId}/reader`)
      .set('Authorization', `Bearer ${secondStudentToken}`)
      .send({ lastPage: 3, bookmarkedPages: [1, 3] });
    expect(readerRes.status).toBe(200);
    expect(readerRes.body.data.bookmark.lastPage).toBe(3);
  });

  it('supports groups, doubts Q&A, and chat conversations', async () => {
    const groupRes = await request(app)
      .post('/api/v1/groups')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ name: 'Systems & OS Study Circle', subject: 'Operating Systems' });
    expect(groupRes.status).toBe(201);
    const groupId = groupRes.body.data.group._id;

    const joinRes = await request(app)
      .post(`/api/v1/groups/${groupId}/join`)
      .set('Authorization', `Bearer ${secondStudentToken}`);
    expect(joinRes.status).toBe(200);
    expect(joinRes.body.data.joined).toBe(true);

    const qRes = await request(app)
      .post('/api/v1/doubts')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'How does Banker algorithm prevent deadlocks?',
        body: 'Looking for an intuitive explanation of safe state verification.',
        subject: 'Operating Systems',
      });
    expect(qRes.status).toBe(201);
    createdQuestionId = qRes.body.data.question._id;

    const aRes = await request(app)
      .post(`/api/v1/doubts/${createdQuestionId}/answers`)
      .set('Authorization', `Bearer ${secondStudentToken}`)
      .send({ body: 'It checks if there exists at least one safe sequence before granting resources.' });
    expect(aRes.status).toBe(201);
    createdAnswerId = aRes.body.data.answer._id;

    const acceptRes = await request(app)
      .post(`/api/v1/doubts/${createdQuestionId}/answers/${createdAnswerId}/accept`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(acceptRes.status).toBe(200);

    const convoRes = await request(app)
      .post('/api/v1/chat/conversations')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ participantIds: [secondStudentId] });
    expect(convoRes.status).toBe(201);
    const convoId = convoRes.body.data.conversation._id;

    const msgRes = await request(app)
      .post(`/api/v1/chat/conversations/${convoId}/messages`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ content: 'Hey, ready for our OS study session?' });
    expect(msgRes.status).toBe(201);
    const msgId = msgRes.body.data.message._id;

    // Second student can delete any message for themselves
    const delForMe = await request(app)
      .delete(`/api/v1/chat/messages/${msgId}?scope=me`)
      .set('Authorization', `Bearer ${secondStudentToken}`);
    expect(delForMe.status).toBe(200);

    // Sender can delete for everyone
    const delForEveryone = await request(app)
      .delete(`/api/v1/chat/messages/${msgId}?scope=everyone`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(delForEveryone.status).toBe(200);
    expect(delForEveryone.body.data.message.isDeleted).toBe(true);

    // Clear full chat history
    const clearRes = await request(app)
      .delete(`/api/v1/chat/conversations/${convoId}/messages`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(clearRes.status).toBe(200);
  });

  it('handles quizzes with negative marking, planner tasks, and AI assistant', async () => {
    const quizRes = await request(app)
      .post('/api/v1/quizzes')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'OS Quick Check',
        subject: 'Operating Systems',
        durationMinutes: 10,
        negativeMarking: 0.25,
        questions: [
          {
            prompt: 'Which scheduling algorithm can cause starvation?',
            options: ['Round Robin', 'Priority Scheduling', 'FCFS', 'None'],
            correctIndex: 1,
            explanation: 'Low-priority processes may wait indefinitely.',
            marks: 1,
          },
        ],
      });
    expect(quizRes.status).toBe(201);
    createdQuizId = quizRes.body.data.quiz._id;

    const fetchQuiz = await request(app)
      .get(`/api/v1/quizzes/${createdQuizId}`)
      .set('Authorization', `Bearer ${secondStudentToken}`);
    expect(fetchQuiz.status).toBe(200);
    createdQuestionQuizId = fetchQuiz.body.data.questions[0]._id;
    expect(fetchQuiz.body.data.questions[0].correctIndex).toBeUndefined();

    const attemptRes = await request(app)
      .post(`/api/v1/quizzes/${createdQuizId}/attempt`)
      .set('Authorization', `Bearer ${secondStudentToken}`)
      .send({
        answers: [{ questionId: createdQuestionQuizId, selectedIndex: 1 }],
        timeTakenSeconds: 45,
      });
    expect(attemptRes.status).toBe(201);
    expect(attemptRes.body.data.attempt.accuracy).toBe(100);

    const aiRes = await request(app)
      .post('/api/v1/ai/summarize')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ noteId: createdNoteId });
    expect(aiRes.status).toBe(200);
    expect(aiRes.body.data.summary).toBeTruthy();

    const taskRes = await request(app)
      .post('/api/v1/planner/tasks')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Revise Deadlocks', subject: 'Operating Systems', priority: 'high' });
    expect(taskRes.status).toBe(201);
  });

  it('enforces RBAC on admin endpoints and records audit logs', async () => {
    const forbidden = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(forbidden.status).toBe(403);

    await User.findByIdAndUpdate(studentId, { role: 'admin' });
    const loginAdmin = await request(app).post('/api/v1/auth/login').send({
      email: 'aarav@studysphere.edu',
      password: 'Password123',
    });
    adminToken = loginAdmin.body.data.accessToken;

    const analyticsRes = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.totals.notes).toBeGreaterThanOrEqual(2);

    const subjectRes = await request(app)
      .post('/api/v1/admin/subjects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Operating Systems', code: 'CS301' });
    expect(subjectRes.status).toBe(201);

    const logsRes = await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(logsRes.status).toBe(200);
    expect(logsRes.body.data.logs.length).toBeGreaterThan(0);
  });

  it('supports universal file uploads and unique SaaS modules (collab docs, focus rooms, knowledge graph, portfolio)', async () => {
    const codeUpload = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${studentToken}`)
      .field('title', 'Dijkstra Algorithm Python Implementation')
      .field('subject', 'Data Structures & Algorithms')
      .attach('file', Buffer.from('def dijkstra(graph, start):\n    return {}\n'), {
        filename: 'dijkstra.py',
        contentType: 'text/x-python',
      });
    expect(codeUpload.status).toBe(201);
    expect(codeUpload.body.data.note.fileType).toBe('code');

    const docRes = await request(app)
      .post('/api/v1/unique/collab-docs')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Midterm Study Guide', subject: 'Operating Systems' });
    expect(docRes.status).toBe(201);

    const roomRes = await request(app)
      .post('/api/v1/unique/focus-rooms')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ name: 'Late Night Sprint', subject: 'Algorithms', pomodoroMinutes: 25 });
    expect(roomRes.status).toBe(201);

    const graphRes = await request(app)
      .get('/api/v1/unique/knowledge-graph')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(graphRes.status).toBe(200);
    expect(graphRes.body.data.nodes.length).toBeGreaterThan(0);

    const portfolioRes = await request(app)
      .get('/api/v1/unique/portfolio')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(portfolioRes.status).toBe(200);
    expect(portfolioRes.body.data.user.name).toBe('Aarav Sharma');
  });
});

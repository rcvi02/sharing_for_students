import fs from 'fs/promises';
import path from 'path';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import Note from '../models/Note.js';
import Group from '../models/Group.js';
import GroupMember from '../models/GroupMember.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';
import FlashcardDeck from '../models/FlashcardDeck.js';
import CollaborativeDoc from '../models/CollaborativeDoc.js';
import FocusRoom from '../models/FocusRoom.js';
import Subject from '../models/Subject.js';
import University from '../models/University.js';
import StudyTask from '../models/StudyTask.js';
import StudySession from '../models/StudySession.js';
import Bookmark from '../models/Bookmark.js';
import NoteFolder from '../models/NoteFolder.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import logger from '../config/logger.js';

async function ensureSampleFile(filename, content) {
  const uploadDir = path.resolve(process.cwd(), 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, filename);
  await fs.writeFile(filePath, content, 'utf8');
  const stats = await fs.stat(filePath);
  return { fileUrl: `/uploads/${filename}`, fileSize: stats.size };
}

export async function seedDatabaseIfEmpty() {
  if (process.env.NODE_ENV === 'test') return;

  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  await ensureDemoSandbox();
}

export async function ensureDemoSandbox() {
  const existingDemo = await User.findOne({ email: 'student@studysphere.edu' });
  const existingAdmin = await User.findOne({ email: 'admin@studysphere.edu' });
  if (existingDemo && existingAdmin) {
    return { demoStudent: existingDemo, admin: existingAdmin };
  }

  logger.info('Creating pre-filled StudySphere testing sandbox...');

  const studentPass = await User.hashPassword('Password123');
  const adminPass = await User.hashPassword('Admin123!');

  const demoStudent =
    existingDemo ||
    (await User.create({
      name: 'Aarav Sharma (Demo)',
      email: 'student@studysphere.edu',
      passwordHash: studentPass,
      role: 'student',
      isVerified: true,
      xp: 480,
      streakCount: 7,
      lastActiveDate: new Date(),
    }));

  const meera =
    (await User.findOne({ email: 'meera@studysphere.edu' })) ||
    (await User.create({
      name: 'Meera Patel',
      email: 'meera@studysphere.edu',
      passwordHash: studentPass,
      role: 'mentor',
      isVerified: true,
      xp: 720,
      streakCount: 14,
      lastActiveDate: new Date(),
    }));

  const rohan =
    (await User.findOne({ email: 'rohan@studysphere.edu' })) ||
    (await User.create({
      name: 'Rohan Verma',
      email: 'rohan@studysphere.edu',
      passwordHash: studentPass,
      role: 'student',
      isVerified: true,
      xp: 340,
      streakCount: 4,
      lastActiveDate: new Date(),
    }));

  const admin =
    existingAdmin ||
    (await User.create({
      name: 'Admin User',
      email: 'admin@studysphere.edu',
      passwordHash: adminPass,
      role: 'admin',
      isVerified: true,
      xp: 950,
      streakCount: 21,
      lastActiveDate: new Date(),
    }));

  const ensureProfile = async (userId, data) => {
    const exists = await Profile.findOne({ userId });
    if (!exists) await Profile.create({ userId, ...data });
  };

  await Promise.all([
    ensureProfile(demoStudent._id, {
      university: 'MIT',
      college: 'School of Engineering',
      course: 'B.Tech',
      branch: 'Computer Science',
      semester: '5',
      interests: ['Operating Systems', 'Algorithms', 'Machine Learning'],
      bio: 'Demo student account pre-filled with notes, quizzes, focus sessions, and chats.',
      badges: [
        { code: 'FIRST_NOTE', title: 'Knowledge Sharer' },
        { code: 'QUIZ_MASTER', title: 'Quiz Master' },
      ],
    }),
    ensureProfile(meera._id, {
      university: 'MIT',
      branch: 'Computer Science',
      semester: '7',
      interests: ['Machine Learning', 'Database Management Systems', 'Operating Systems'],
      bio: 'Senior mentor helping peers master core subjects.',
      badges: [
        { code: 'FIRST_NOTE', title: 'Knowledge Sharer' },
        { code: 'HELPFUL_PEER', title: 'Helpful Peer' },
      ],
    }),
    ensureProfile(rohan._id, {
      university: 'Stanford',
      branch: 'Computer Science',
      semester: '5',
      interests: ['Computer Networks', 'Software Engineering'],
      bio: 'Sharing concise exam revision sheets.',
    }),
    ensureProfile(admin._id, {
      university: 'StudySphere HQ',
      branch: 'Platform Operations',
      bio: 'Platform moderator and taxonomy maintainer.',
    }),
  ]);

  for (const s of [
    { name: 'Operating Systems', code: 'CS301', branch: 'CSE', semester: '5' },
    { name: 'Data Structures & Algorithms', code: 'CS201', branch: 'CSE', semester: '3' },
    { name: 'Database Management Systems', code: 'CS302', branch: 'CSE', semester: '5' },
    { name: 'Computer Networks', code: 'CS303', branch: 'CSE', semester: '5' },
    { name: 'Machine Learning', code: 'CS401', branch: 'CSE', semester: '7' },
  ]) {
    await Subject.updateOne({ name: s.name }, { $setOnInsert: s }, { upsert: true });
  }

  for (const u of [
    { name: 'Massachusetts Institute of Technology', shortName: 'MIT', location: 'Cambridge, MA' },
    { name: 'Stanford University', shortName: 'Stanford', location: 'Stanford, CA' },
  ]) {
    await University.updateOne({ name: u.name }, { $setOnInsert: u }, { upsert: true });
  }

  const osFile = await ensureSampleFile(
    'seed-os-deadlocks.md',
    `# Operating Systems: Process Scheduling & Deadlocks\n\n## 1. CPU Scheduling\n- FCFS: Simple FIFO queue, suffers from convoy effect.\n- SJF / SRTF: Optimal average waiting time, risks starvation.\n- Round Robin: Preemptive time-quantum scheduling ideal for time-sharing.\n\n## 2. Four Coffman Conditions for Deadlock\n1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait\n\n## 3. Banker's Algorithm\nVerifies whether granting a resource request leaves the system in a safe state.`
  );

  const dsaFile = await ensureSampleFile(
    'seed-dijkstra-graphs.py',
    `# Shortest Path Algorithms: Dijkstra & Bellman-Ford\nimport heapq\n\ndef dijkstra(graph, start):\n    dist = {node: float('inf') for node in graph}\n    dist[start] = 0\n    pq = [(0, start)]\n    while pq:\n        curr_dist, u = heapq.heappop(pq)\n        if curr_dist > dist[u]:\n            continue\n        for v, weight in graph[u]:\n            if curr_dist + weight < dist[v]:\n                dist[v] = curr_dist + weight\n                heapq.heappush(pq, (dist[v], v))\n    return dist\n`
  );

  const dbmsFile = await ensureSampleFile(
    'seed-dbms-pyq-2025.md',
    `# DBMS End-Semester PYQ (2025)\n\nQ1. Explain BCNF vs 3NF with a concrete functional dependency example.\nQ2. Describe Write-Ahead Logging (WAL) and ARIES recovery phases.\nQ3. Compare Two-Phase Locking (2PL) with Timestamp Ordering concurrency control.`
  );

  await Note.create([
    {
      authorId: meera._id,
      title: 'Operating Systems: Scheduling & Deadlocks Master Guide',
      description: 'Concise exam-ready notes covering CPU scheduling, semaphores, and Banker’s Algorithm.',
      subject: 'Operating Systems',
      topic: 'Deadlocks',
      university: 'MIT',
      branch: 'Computer Science',
      semester: '5',
      tags: ['os', 'deadlocks', 'scheduling'],
      fileUrl: osFile.fileUrl,
      fileName: 'os-deadlocks-guide.md',
      mimeType: 'text/markdown',
      fileType: 'text',
      fileSize: osFile.fileSize,
      extractedText: 'CPU Scheduling FCFS SJF Round Robin Deadlock Mutual Exclusion Hold and Wait No Preemption Circular Wait Bankers Algorithm safe state.',
      visibility: 'public',
      viewCount: 142,
      downloadCount: 68,
      averageRating: 4.9,
      ratingsCount: 18,
      qualityScore: 94,
    },
    {
      authorId: demoStudent._id,
      title: 'Dijkstra Shortest Path — Clean Python Reference',
      description: 'Annotated Python priority-queue implementation with O((V+E) log V) complexity notes.',
      subject: 'Data Structures & Algorithms',
      topic: 'Graph Algorithms',
      university: 'MIT',
      branch: 'Computer Science',
      semester: '3',
      tags: ['graphs', 'dijkstra', 'python'],
      fileUrl: dsaFile.fileUrl,
      fileName: 'dijkstra-graphs.py',
      mimeType: 'text/x-python',
      fileType: 'code',
      fileSize: dsaFile.fileSize,
      extractedText: 'Dijkstra Bellman-Ford heapq shortest path graph priority queue.',
      visibility: 'public',
      viewCount: 95,
      downloadCount: 41,
      averageRating: 4.8,
      ratingsCount: 11,
      qualityScore: 88,
    },
    {
      authorId: rohan._id,
      title: 'DBMS 2025 Previous-Year Question Paper & Solutions',
      description: 'Solved university PYQ covering Normalization (BCNF/3NF), WAL recovery, and 2PL.',
      subject: 'Database Management Systems',
      topic: 'Transactions & Normalization',
      university: 'Stanford',
      branch: 'Computer Science',
      semester: '5',
      tags: ['dbms', 'pyq', 'bcnf', '2pl'],
      fileUrl: dbmsFile.fileUrl,
      fileName: 'dbms-pyq-2025.md',
      mimeType: 'text/markdown',
      fileType: 'text',
      fileSize: dbmsFile.fileSize,
      extractedText: 'BCNF 3NF functional dependency Write-Ahead Logging ARIES Two-Phase Locking concurrency control.',
      visibility: 'public',
      isPyq: true,
      viewCount: 210,
      downloadCount: 114,
      averageRating: 4.9,
      ratingsCount: 24,
      qualityScore: 96,
    },
  ]);

  const group = await Group.create({
    name: 'MIT CS Semester 5 Study Circle',
    slug: 'mit-cs-sem5-study-circle',
    description: 'Collaborative group for Operating Systems, DBMS, and Computer Networks exam prep.',
    subject: 'Operating Systems',
    university: 'MIT',
    visibility: 'public',
    creatorId: meera._id,
    membersCount: 2,
    announcements: [
      {
        authorId: meera._id,
        title: 'Midterm Revision Sprint This Weekend',
        content: 'Join our Focus Room at 7 PM for a 2-hour OS & DBMS PYQ solving session.',
      },
    ],
    events: [
      {
        creatorId: meera._id,
        title: 'Banker’s Algorithm & Deadlocks Live Walkthrough',
        description: 'Step-by-step numerical practice.',
        scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await GroupMember.create([
    { groupId: group._id, userId: meera._id, role: 'owner', status: 'active' },
    { groupId: group._id, userId: demoStudent._id, role: 'member', status: 'active' },
  ]);

  const q1 = await Question.create({
    authorId: demoStudent._id,
    title: 'Why does Dijkstra’s algorithm fail with negative edge weights?',
    body: 'I understand greedy relaxation, but why does marking a node visited early break correctness when negative edges exist?',
    subject: 'Data Structures & Algorithms',
    tags: ['graphs', 'dijkstra'],
    viewsCount: 48,
    answersCount: 1,
  });

  const a1 = await Answer.create({
    questionId: q1._id,
    authorId: meera._id,
    body: 'Dijkstra assumes that adding more edges never decreases path length. With a negative edge, a longer path discovered later could actually have a smaller total weight, violating the greedy invariant. Use Bellman-Ford instead.',
    upvotes: [demoStudent._id, rohan._id],
    isAccepted: true,
  });
  q1.acceptedAnswerId = a1._id;
  await q1.save();

  const quiz = await Quiz.create({
    creatorId: meera._id,
    title: 'Operating Systems & DBMS Core Check',
    description: 'Quick 3-question diagnostic with 0.25 negative marking.',
    subject: 'Operating Systems',
    semester: '5',
    durationMinutes: 10,
    negativeMarking: 0.25,
    questionsCount: 3,
  });

  await QuizQuestion.create([
    {
      quizId: quiz._id,
      prompt: 'Which scheduling algorithm is most prone to starvation of long processes?',
      options: ['Round Robin', 'Shortest Job First (SJF)', 'First-Come First-Served', 'FIFO'],
      correctIndex: 1,
      explanation: 'Continuously arriving short jobs can starve longer jobs in SJF.',
      marks: 1,
    },
    {
      quizId: quiz._id,
      prompt: 'Which normal form eliminates all transitive dependencies of non-prime attributes?',
      options: ['1NF', '2NF', '3NF', 'Unnormalized'],
      correctIndex: 2,
      explanation: 'Third Normal Form (3NF) removes transitive functional dependencies.',
      marks: 1,
    },
    {
      quizId: quiz._id,
      prompt: 'Which Coffman condition is broken if processes must request all resources at once?',
      options: ['Mutual Exclusion', 'Hold and Wait', 'Circular Wait', 'No Preemption'],
      correctIndex: 1,
      explanation: 'Requesting all resources atomically prevents holding one resource while waiting for another.',
      marks: 1,
    },
  ]);

  await FlashcardDeck.create({
    userId: meera._id,
    title: 'OS Deadlocks & Memory Flashcards',
    subject: 'Operating Systems',
    visibility: 'public',
    cards: [
      { front: 'What are the 4 Coffman conditions for deadlock?', back: 'Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.' },
      { front: 'What is Thrashing?', back: 'Excessive paging where a system spends more time swapping pages than executing instructions.' },
      { front: 'What does TLB stand for?', back: 'Translation Lookaside Buffer — a hardware cache for page table entries.' },
    ],
  });

  await CollaborativeDoc.create({
    title: 'CS301 Operating Systems — Shared Midterm Cheat Sheet',
    subject: 'Operating Systems',
    content: '# CS301 Midterm Cheat Sheet\n\n## Process States\nNew -> Ready -> Running -> Waiting -> Terminated\n\n## Deadlock Prevention\nBreak any one of the 4 Coffman conditions.',
    ownerId: meera._id,
    collaborators: [meera._id, demoStudent._id],
    lastEditedBy: demoStudent._id,
    version: 2,
  });

  await FocusRoom.create({
    name: 'Silent Deep Work — Exam Prep',
    subject: 'Operating Systems',
    hostId: meera._id,
    participants: [meera._id],
    pomodoroMinutes: 25,
  });

  await StudyTask.create([
    {
      userId: demoStudent._id,
      title: 'Solve 2025 DBMS PYQ Paper',
      subject: 'Database Management Systems',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      priority: 'high',
      status: 'todo',
      isExam: true,
    },
    {
      userId: demoStudent._id,
      title: 'Review OS Deadlock Notes',
      subject: 'Operating Systems',
      dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      priority: 'medium',
      status: 'in_progress',
    },
  ]);

  await Notification.create({
    userId: demoStudent._id,
    type: 'doubt',
    title: 'Your doubt received an accepted answer',
    message: 'Meera Patel answered "Why does Dijkstra’s algorithm fail with negative edge weights?"',
    link: '/doubts',
  });

  // Pre-fill demo student's Library Folder, Bookmark, Focus Sessions, Quiz Attempt, and Chat
  const existingNotes = await Note.find().limit(2);
  const demoFolder = await NoteFolder.create({
    userId: demoStudent._id,
    name: 'Midterm Exam Prep',
    description: 'High-priority revision notes',
  });

  if (existingNotes[0]) {
    await Bookmark.create({
      userId: demoStudent._id,
      noteId: existingNotes[0]._id,
      folderId: demoFolder._id,
      lastPage: 2,
      annotations: [{ page: 1, note: 'Memorize the 4 Coffman deadlock conditions for midterm!' }],
    });
  }

  await StudySession.create([
    { userId: demoStudent._id, mode: 'pomodoro', durationMinutes: 25, subject: 'Operating Systems' },
    { userId: demoStudent._id, mode: 'deep_work', durationMinutes: 45, subject: 'Database Management Systems' },
  ]);

  const quizQs = await QuizQuestion.find({ quizId: quiz._id });
  if (quizQs.length) {
    await QuizAttempt.create([
      {
        quizId: quiz._id,
        userId: demoStudent._id,
        answers: quizQs.map((q, i) => ({
          questionId: q._id,
          selectedIndex: i === 2 ? 0 : q.correctIndex,
          isCorrect: i !== 2,
        })),
        score: 1.75,
        maxScore: 3,
        accuracy: 67,
        timeTakenSeconds: 74,
      },
    ]);
  }

  const demoConvo = await Conversation.create({
    type: 'direct',
    participants: [demoStudent._id, meera._id],
    createdBy: meera._id,
    lastMessageAt: new Date(),
    lastMessagePreview: 'Hey Aarav! Ready for our OS & DBMS revision session?',
  });

  await Message.create([
    {
      conversationId: demoConvo._id,
      senderId: demoStudent._id,
      content: 'Hi Meera! Can you share your Operating Systems deadlock notes?',
      readBy: [demoStudent._id, meera._id],
    },
    {
      conversationId: demoConvo._id,
      senderId: meera._id,
      content: 'Hey Aarav! Ready for our OS & DBMS revision session?',
      readBy: [meera._id],
    },
  ]);

  logger.info('Seeded StudySphere sample dataset successfully');
  return { demoStudent, admin };
}

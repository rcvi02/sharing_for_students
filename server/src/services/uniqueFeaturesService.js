import CollaborativeDoc from '../models/CollaborativeDoc.js';
import FocusRoom from '../models/FocusRoom.js';
import MentorshipRequest from '../models/MentorshipRequest.js';
import Note from '../models/Note.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import StudyTask from '../models/StudyTask.js';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import { ApiError } from '../utils/ApiError.js';
import { cache } from '../utils/cache.js';

export async function listCollaborativeDocs(userId) {
  return CollaborativeDoc.find({
    $or: [{ visibility: 'public' }, { ownerId: userId }, { collaborators: userId }],
  })
    .populate('ownerId', 'name')
    .populate('lastEditedBy', 'name')
    .sort({ updatedAt: -1 });
}

export async function createCollaborativeDoc(userId, { title, subject, content, visibility }) {
  return CollaborativeDoc.create({
    title,
    subject: subject || 'General',
    content: content || `# ${title}\n\nStart collaborating on study notes here...`,
    visibility: visibility || 'public',
    ownerId: userId,
    collaborators: [userId],
    lastEditedBy: userId,
  });
}

export async function updateCollaborativeDoc(docId, userId, { title, content }) {
  const doc = await CollaborativeDoc.findById(docId);
  if (!doc) throw new ApiError(404, 'Collaborative document not found');
  if (
    doc.visibility === 'private' &&
    doc.ownerId.toString() !== userId.toString() &&
    !doc.collaborators.some((c) => c.toString() === userId.toString())
  ) {
    throw new ApiError(403, 'Not authorized to edit this private document');
  }

  if (title) doc.title = title;
  if (typeof content === 'string') doc.content = content;
  if (!doc.collaborators.some((c) => c.toString() === userId.toString())) {
    doc.collaborators.push(userId);
  }
  doc.version += 1;
  doc.lastEditedBy = userId;
  await doc.save();
  return doc.populate('lastEditedBy', 'name');
}

export async function listFocusRooms() {
  return FocusRoom.find({ isActive: true })
    .populate('hostId', 'name')
    .populate('participants', 'name xp')
    .sort({ createdAt: -1 });
}

export async function createFocusRoom(userId, { name, subject, pomodoroMinutes }) {
  const room = await FocusRoom.create({
    name,
    subject: subject || 'Deep Work',
    pomodoroMinutes: Number(pomodoroMinutes) || 25,
    hostId: userId,
    participants: [userId],
  });
  return room.populate('participants', 'name xp');
}

export async function toggleJoinFocusRoom(roomId, userId) {
  const room = await FocusRoom.findById(roomId);
  if (!room) throw new ApiError(404, 'Focus room not found');

  const uid = userId.toString();
  const joined = room.participants.some((p) => p.toString() === uid);
  if (joined) {
    room.participants = room.participants.filter((p) => p.toString() !== uid);
  } else {
    room.participants.push(userId);
  }
  await room.save();
  return { joined: !joined, room: await room.populate('participants', 'name xp') };
}

export async function getExamPrepBundle(userId, subject = '') {
  const subjectFilter = subject.trim() ? { subject: new RegExp(subject.trim(), 'i') } : {};
  const [notes, pyqs, quizzes, tasks] = await Promise.all([
    Note.find({ visibility: 'public', moderationStatus: 'approved', isPyq: false, ...subjectFilter })
      .select('title subject semester averageRating downloadCount fileType')
      .sort({ averageRating: -1 })
      .limit(8),
    Note.find({ visibility: 'public', moderationStatus: 'approved', isPyq: true, ...subjectFilter })
      .select('title subject semester university downloadCount fileType')
      .sort({ createdAt: -1 })
      .limit(8),
    Quiz.find({ isPublished: true, ...subjectFilter }).sort({ createdAt: -1 }).limit(6),
    StudyTask.find({ userId, ...subjectFilter }).sort({ dueDate: 1 }).limit(10),
  ]);

  return { notes, pyqs, quizzes, tasks };
}

export async function getKnowledgeGraph() {
  const cached = cache.get('knowledge_graph');
  if (cached) return cached;

  const [notes, questions, quizzes] = await Promise.all([
    Note.find({ visibility: 'public', moderationStatus: 'approved' }).select('subject topic tags').limit(60),
    Question.find().select('subject tags').limit(40),
    Quiz.find({ isPublished: true }).select('subject title').limit(30),
  ]);

  const subjectMap = new Map();
  const ensureSubject = (name) => {
    const key = (name || 'General').trim();
    if (!subjectMap.has(key)) {
      subjectMap.set(key, { subject: key, notesCount: 0, doubtsCount: 0, quizzesCount: 0, topics: new Set() });
    }
    return subjectMap.get(key);
  };

  for (const n of notes) {
    const entry = ensureSubject(n.subject);
    entry.notesCount += 1;
    if (n.topic) entry.topics.add(n.topic);
    (n.tags || []).slice(0, 3).forEach((t) => entry.topics.add(t));
  }
  for (const q of questions) {
    const entry = ensureSubject(q.subject);
    entry.doubtsCount += 1;
    (q.tags || []).slice(0, 3).forEach((t) => entry.topics.add(t));
  }
  for (const qz of quizzes) {
    ensureSubject(qz.subject).quizzesCount += 1;
  }

  const nodes = Array.from(subjectMap.values()).map((s) => ({
    subject: s.subject,
    notesCount: s.notesCount,
    doubtsCount: s.doubtsCount,
    quizzesCount: s.quizzesCount,
    topics: Array.from(s.topics).slice(0, 8),
  }));

  cache.set('knowledge_graph', { nodes }, 15000);
  return { nodes };
}

export async function listMentorsAndRequests(userId) {
  const [mentors, requests] = await Promise.all([
    User.find({ _id: { $ne: userId }, isBlocked: false })
      .select('name role xp streakCount')
      .sort({ xp: -1 })
      .limit(12),
    MentorshipRequest.find({ $or: [{ menteeId: userId }, { mentorId: userId }] })
      .populate('menteeId', 'name xp')
      .populate('mentorId', 'name xp')
      .sort({ createdAt: -1 }),
  ]);

  return { mentors, requests };
}

export async function createMentorshipRequest(menteeId, { mentorId, topic, message }) {
  if (menteeId.toString() === mentorId.toString()) {
    throw new ApiError(400, 'Cannot request mentorship from yourself');
  }
  return MentorshipRequest.create({ menteeId, mentorId, topic, message });
}

export async function respondMentorshipRequest(requestId, mentorId, status) {
  const reqDoc = await MentorshipRequest.findOne({ _id: requestId, mentorId });
  if (!reqDoc) throw new ApiError(404, 'Mentorship request not found');
  reqDoc.status = status;
  await reqDoc.save();
  return reqDoc;
}

export async function getAcademicPortfolio(userId) {
  const [user, profile, notes, attempts] = await Promise.all([
    User.findById(userId).select('name role xp streakCount createdAt'),
    Profile.findOne({ userId }),
    Note.find({ authorId: userId, visibility: 'public', moderationStatus: 'approved' })
      .select('title subject averageRating downloadCount fileType createdAt')
      .sort({ downloadCount: -1 })
      .limit(6),
    QuizAttempt.find({ userId }).select('accuracy score maxScore'),
  ]);
  if (!user) throw new ApiError(404, 'Student not found');

  const avgQuizAccuracy = attempts.length
    ? Math.round(attempts.reduce((acc, a) => acc + a.accuracy, 0) / attempts.length)
    : 0;

  return {
    user,
    profile,
    topNotes: notes,
    stats: {
      totalNotes: notes.length,
      quizzesCompleted: attempts.length,
      avgQuizAccuracy,
    },
  };
}

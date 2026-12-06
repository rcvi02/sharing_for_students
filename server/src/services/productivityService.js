import StudyTask from '../models/StudyTask.js';
import StudySession from '../models/StudySession.js';
import FlashcardDeck from '../models/FlashcardDeck.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { awardXp } from '../helpers/xpHelper.js';
import { XP_REWARDS } from '../constants/gamification.js';

export async function listTasks(userId) {
  return StudyTask.find({ userId }).sort({ dueDate: 1, createdAt: -1 });
}

export async function createTask(userId, payload) {
  return StudyTask.create({
    ...payload,
    dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
    userId,
  });
}

export async function updateTask(taskId, userId, payload) {
  const task = await StudyTask.findOneAndUpdate(
    { _id: taskId, userId },
    {
      $set: {
        ...payload,
        ...(payload.dueDate !== undefined
          ? { dueDate: payload.dueDate ? new Date(payload.dueDate) : null }
          : {}),
      },
    },
    { new: true, runValidators: true }
  );
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

export async function deleteTask(taskId, userId) {
  const deleted = await StudyTask.findOneAndDelete({ _id: taskId, userId });
  if (!deleted) throw new ApiError(404, 'Task not found');
  return { deleted: true };
}

export async function listSessions(userId) {
  const sessions = await StudySession.find({ userId }).sort({ completedAt: -1 }).limit(30);
  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  return { sessions, totalMinutes };
}

export async function logSession(userId, payload) {
  const session = await StudySession.create({ ...payload, userId });
  await awardXp(userId, XP_REWARDS.STUDY_SESSION);
  return session;
}

export async function listFlashcardDecks(userId) {
  return FlashcardDeck.find({
    $or: [{ userId }, { visibility: 'public' }],
  })
    .populate('userId', 'name')
    .sort({ createdAt: -1 });
}

export async function createFlashcardDeck(userId, payload) {
  return FlashcardDeck.create({ ...payload, userId });
}

export async function getLeaderboard() {
  return User.find({ isBlocked: false })
    .select('name role xp streakCount')
    .sort({ xp: -1, streakCount: -1 })
    .limit(20);
}

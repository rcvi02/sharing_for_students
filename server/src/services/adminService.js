import User from '../models/User.js';
import Note from '../models/Note.js';
import Group from '../models/Group.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import Report from '../models/Report.js';
import Subject from '../models/Subject.js';
import University from '../models/University.js';
import AuditLog from '../models/AuditLog.js';
import { ApiError } from '../utils/ApiError.js';

export async function recordAudit({ actorId, action, targetType, targetId, details = {}, ipAddress = '' }) {
  return AuditLog.create({
    actorId,
    action,
    targetType,
    targetId: String(targetId),
    details,
    ipAddress,
  });
}

export async function getPlatformAnalytics() {
  const [
    usersCount,
    notesCount,
    groupsCount,
    questionsCount,
    quizzesCount,
    openReportsCount,
    notesBySubject,
  ] = await Promise.all([
    User.countDocuments(),
    Note.countDocuments(),
    Group.countDocuments(),
    Question.countDocuments(),
    Quiz.countDocuments(),
    Report.countDocuments({ status: 'open' }),
    Note.aggregate([
      { $group: { _id: '$subject', count: { $sum: 1 }, downloads: { $sum: '$downloadCount' } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
  ]);

  return {
    totals: {
      users: usersCount,
      notes: notesCount,
      groups: groupsCount,
      questions: questionsCount,
      quizzes: quizzesCount,
      openReports: openReportsCount,
    },
    notesBySubject: notesBySubject.map((item) => ({
      subject: item._id || 'Other',
      notes: item.count,
      downloads: item.downloads,
    })),
  };
}

export async function listUsersForAdmin() {
  return User.find().select('name email role isVerified isBlocked xp streakCount createdAt').sort({ createdAt: -1 }).limit(100);
}

export async function updateUserByAdmin(actorId, targetUserId, { role, isBlocked }, ipAddress) {
  const user = await User.findById(targetUserId);
  if (!user) throw new ApiError(404, 'User not found');

  if (role) user.role = role;
  if (typeof isBlocked === 'boolean') user.isBlocked = isBlocked;
  await user.save();

  await recordAudit({
    actorId,
    action: 'ADMIN_UPDATE_USER',
    targetType: 'user',
    targetId: user._id,
    details: { role, isBlocked },
    ipAddress,
  });

  return user;
}

export async function createReport(reporterId, payload) {
  return Report.create({ ...payload, reporterId });
}

export async function listReports() {
  return Report.find()
    .populate('reporterId', 'name email')
    .sort({ createdAt: -1 })
    .limit(100);
}

export async function resolveReport(actorId, reportId, status, ipAddress) {
  const report = await Report.findByIdAndUpdate(
    reportId,
    { status, resolvedBy: actorId },
    { new: true }
  );
  if (!report) throw new ApiError(404, 'Report not found');

  await recordAudit({
    actorId,
    action: 'RESOLVE_REPORT',
    targetType: 'report',
    targetId: report._id,
    details: { status },
    ipAddress,
  });

  return report;
}

export async function getTaxonomy() {
  const [subjects, universities] = await Promise.all([
    Subject.find().sort({ name: 1 }),
    University.find().sort({ name: 1 }),
  ]);
  return { subjects, universities };
}

export async function createSubject(actorId, payload, ipAddress) {
  const subject = await Subject.create(payload);
  await recordAudit({
    actorId,
    action: 'CREATE_SUBJECT',
    targetType: 'subject',
    targetId: subject._id,
    details: payload,
    ipAddress,
  });
  return subject;
}

export async function createUniversity(actorId, payload, ipAddress) {
  const university = await University.create(payload);
  await recordAudit({
    actorId,
    action: 'CREATE_UNIVERSITY',
    targetType: 'university',
    targetId: university._id,
    details: payload,
    ipAddress,
  });
  return university;
}

export async function listAuditLogs() {
  return AuditLog.find().populate('actorId', 'name email role').sort({ createdAt: -1 }).limit(100);
}

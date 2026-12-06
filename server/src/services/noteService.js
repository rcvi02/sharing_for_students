import Note from '../models/Note.js';
import Rating from '../models/Rating.js';
import Comment from '../models/Comment.js';
import Profile from '../models/Profile.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, getPaginationParams } from '../utils/pagination.js';
import { extractTextFromFile } from '../utils/textExtractor.js';
import { resolveFileType } from '../middlewares/uploadMiddleware.js';
import { buildPublicFileUrl, deleteStoredFile } from '../integrations/storage/storageService.js';
import { awardXp } from '../helpers/xpHelper.js';
import { XP_REWARDS } from '../constants/gamification.js';
import { createNotification } from './notificationService.js';

export async function createNote(userId, payload, file) {
  if (!file) {
    throw new ApiError(400, 'A study document file (PDF, DOCX, PPTX, or image) is required');
  }

  const fileType = resolveFileType(file.mimetype, file.originalname);
  if (!fileType) {
    throw new ApiError(400, 'Blocked or unsupported file type');
  }

  const extractedText = await extractTextFromFile(file.path, fileType);
  const qualityScore = Math.min(
    100,
    55 +
      (payload.description?.length > 40 ? 15 : 0) +
      (payload.tags?.length >= 2 ? 10 : 0) +
      (extractedText.length > 200 ? 20 : 0)
  );

  const note = await Note.create({
    ...payload,
    authorId: userId,
    fileUrl: buildPublicFileUrl(file.filename),
    fileName: file.originalname,
    mimeType: file.mimetype,
    fileType,
    fileSize: file.size,
    extractedText,
    qualityScore,
  });

  await awardXp(userId, XP_REWARDS.UPLOAD_NOTE, 'FIRST_NOTE');
  return note.populate('authorId', 'name role xp');
}

export async function listNotes(query) {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { visibility: 'public', moderationStatus: 'approved' };

  if (query.subject) filter.subject = new RegExp(query.subject, 'i');
  if (query.university) filter.university = new RegExp(query.university, 'i');
  if (query.branch) filter.branch = new RegExp(query.branch, 'i');
  if (query.semester) filter.semester = query.semester;
  if (query.isPyq === 'true') filter.isPyq = true;

  if (query.q && query.q.trim()) {
    const regex = new RegExp(query.q.trim(), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { subject: regex },
      { topic: regex },
      { tags: regex },
      { extractedText: regex },
    ];
  }

  const sortMap = {
    latest: { createdAt: -1 },
    trending: { viewCount: -1, downloadCount: -1 },
    downloads: { downloadCount: -1 },
    rating: { averageRating: -1, ratingsCount: -1 },
  };
  const sort = sortMap[query.sort] || sortMap.latest;

  const [notes, total] = await Promise.all([
    Note.find(filter)
      .select('-extractedText')
      .populate('authorId', 'name role xp')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Note.countDocuments(filter),
  ]);

  return { notes, pagination: buildPaginationMeta({ page, limit, total }) };
}

export async function getSearchSuggestions(q = '') {
  if (!q.trim()) return [];
  const regex = new RegExp(q.trim(), 'i');
  const notes = await Note.find({
    visibility: 'public',
    moderationStatus: 'approved',
    $or: [{ title: regex }, { subject: regex }, { topic: regex }],
  })
    .select('title subject topic')
    .limit(6);
  return notes;
}

export async function getNoteFacets() {
  const [noteSubjects, noteSemesters, noteUniversities] = await Promise.all([
    Note.distinct('subject', { visibility: 'public', moderationStatus: 'approved' }),
    Note.distinct('semester', { visibility: 'public', moderationStatus: 'approved' }),
    Note.distinct('university', { visibility: 'public', moderationStatus: 'approved' }),
  ]);

  const clean = (arr) =>
    Array.from(new Set(arr.map((v) => String(v || '').trim()).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b)
    );

  const subjects = clean(noteSubjects);
  const semesters = clean(noteSemesters);
  const universities = clean(noteUniversities);

  return {
    subjects,
    semesters,
    universities,
    hasRealData: subjects.length > 0,
  };
}

export async function getRecommendedNotes(userId) {
  const profile = await Profile.findOne({ userId });
  const filter = { visibility: 'public', moderationStatus: 'approved' };

  if (profile) {
    const or = [];
    if (profile.branch) or.push({ branch: profile.branch });
    if (profile.semester) or.push({ semester: profile.semester });
    if (profile.interests?.length) or.push({ subject: { $in: profile.interests } });
    if (or.length) filter.$or = or;
  }

  return Note.find(filter)
    .select('-extractedText')
    .populate('authorId', 'name role')
    .sort({ averageRating: -1, downloadCount: -1 })
    .limit(8);
}

export async function getMyNotes(userId) {
  return Note.find({ authorId: userId }).select('-extractedText').sort({ createdAt: -1 });
}

export async function getNoteById(noteId, viewerId = null) {
  const note = await Note.findById(noteId).populate('authorId', 'name role xp');
  if (!note || note.moderationStatus === 'removed') {
    throw new ApiError(404, 'Note not found');
  }
  const isOwner = viewerId && note.authorId._id.toString() === viewerId.toString();
  if (note.visibility === 'private' && !isOwner) {
    throw new ApiError(403, 'This note is private');
  }

  note.viewCount += 1;
  await note.save();
  return note;
}

export async function updateNote(noteId, userId, payload, file = null) {
  const note = await Note.findById(noteId);
  if (!note) throw new ApiError(404, 'Note not found');
  if (note.authorId.toString() !== userId.toString()) {
    throw new ApiError(403, 'Only the author can edit this note');
  }

  Object.assign(note, payload);
  if (file) {
    const fileType = resolveFileType(file.mimetype, file.originalname);
    if (!fileType) throw new ApiError(400, 'Blocked or unsupported file format');
    await deleteStoredFile(note.fileUrl);
    note.fileUrl = buildPublicFileUrl(file.filename);
    note.fileName = file.originalname;
    note.mimeType = file.mimetype;
    note.fileType = fileType;
    note.fileSize = file.size;
    note.extractedText = await extractTextFromFile(file.path, fileType);
  }

  await note.save();
  return note;
}

export async function deleteNote(noteId, user) {
  const note = await Note.findById(noteId);
  if (!note) throw new ApiError(404, 'Note not found');

  const isOwner = note.authorId.toString() === user._id.toString();
  const isAdmin = user.role === 'admin' || user.role === 'moderator';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Not authorized to delete this note');
  }

  await deleteStoredFile(note.fileUrl);
  await note.deleteOne();
  return { deleted: true };
}

export async function recordDownloadAndGetNote(noteId, viewerId = null) {
  const note = await Note.findById(noteId);
  if (!note || note.moderationStatus === 'removed') {
    throw new ApiError(404, 'Note not found');
  }
  const isOwner = viewerId && note.authorId.toString() === viewerId.toString();
  if (note.visibility === 'private' && !isOwner) {
    throw new ApiError(403, 'Private note download denied');
  }

  note.downloadCount += 1;
  await note.save();
  return note;
}

export async function rateNote(noteId, userId, { score, review }) {
  const note = await Note.findById(noteId);
  if (!note) throw new ApiError(404, 'Note not found');

  await Rating.findOneAndUpdate(
    { userId, noteId },
    { score, review },
    { upsert: true, new: true, runValidators: true }
  );

  const stats = await Rating.aggregate([
    { $match: { noteId: note._id } },
    { $group: { _id: '$noteId', avg: { $avg: '$score' }, count: { $sum: 1 } } },
  ]);

  note.averageRating = stats[0] ? Number(stats[0].avg.toFixed(2)) : score;
  note.ratingsCount = stats[0] ? stats[0].count : 1;
  await note.save();

  return { averageRating: note.averageRating, ratingsCount: note.ratingsCount };
}

export async function listNoteComments(noteId, query) {
  const { page, limit, skip } = getPaginationParams(query);
  const [comments, total] = await Promise.all([
    Comment.find({ noteId })
      .populate('userId', 'name role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Comment.countDocuments({ noteId }),
  ]);
  return { comments, pagination: buildPaginationMeta({ page, limit, total }) };
}

export async function addNoteComment(noteId, userId, { content, parentId }) {
  const note = await Note.findById(noteId);
  if (!note) throw new ApiError(404, 'Note not found');

  const comment = await Comment.create({ noteId, userId, content, parentId: parentId || null });
  if (note.authorId.toString() !== userId.toString()) {
    await createNotification({
      userId: note.authorId,
      type: 'note',
      title: 'New Comment on Your Note',
      message: `Someone commented on "${note.title.slice(0, 55)}"`,
      link: `/notes/${note._id}`,
    });
  }
  return comment.populate('userId', 'name role');
}

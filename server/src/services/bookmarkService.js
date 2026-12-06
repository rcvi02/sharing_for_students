import Bookmark from '../models/Bookmark.js';
import NoteFolder from '../models/NoteFolder.js';
import Note from '../models/Note.js';
import { ApiError } from '../utils/ApiError.js';

export async function getUserLibrary(userId) {
  const [bookmarks, folders] = await Promise.all([
    Bookmark.find({ userId })
      .populate({
        path: 'noteId',
        select: '-extractedText',
        populate: { path: 'authorId', select: 'name role' },
      })
      .sort({ lastReadAt: -1 }),
    NoteFolder.find({ userId }).sort({ name: 1 }),
  ]);
  return { bookmarks, folders };
}

export async function createFolder(userId, payload) {
  return NoteFolder.create({ ...payload, userId });
}

export async function deleteFolder(userId, folderId) {
  const deleted = await NoteFolder.findOneAndDelete({ _id: folderId, userId });
  if (!deleted) throw new ApiError(404, 'Folder not found');
  await Bookmark.updateMany({ userId, folderId }, { $set: { folderId: null } });
  return { deleted: true };
}

export async function assignBookmarkFolder(userId, noteId, folderId) {
  const bookmark = await Bookmark.findOneAndUpdate(
    { userId, noteId },
    { $set: { folderId: folderId || null } },
    { new: true }
  );
  if (!bookmark) throw new ApiError(404, 'Bookmark not found');
  return bookmark;
}

export async function toggleBookmark(userId, noteId, folderId = null) {
  const note = await Note.findById(noteId);
  if (!note) throw new ApiError(404, 'Note not found');

  const existing = await Bookmark.findOne({ userId, noteId });
  if (existing) {
    await existing.deleteOne();
    return { bookmarked: false };
  }

  const bookmark = await Bookmark.create({ userId, noteId, folderId });
  return { bookmarked: true, bookmark };
}

export async function updateReaderState(userId, noteId, { lastPage, bookmarkedPages, annotations }) {
  const note = await Note.findById(noteId);
  if (!note) throw new ApiError(404, 'Note not found');

  const update = { lastReadAt: new Date() };
  if (typeof lastPage === 'number') update.lastPage = lastPage;
  if (Array.isArray(bookmarkedPages)) update.bookmarkedPages = bookmarkedPages;
  if (Array.isArray(annotations)) update.annotations = annotations;

  return Bookmark.findOneAndUpdate(
    { userId, noteId },
    { $set: update },
    { upsert: true, new: true, runValidators: true }
  );
}

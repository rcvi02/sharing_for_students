import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as bookmarkService from '../services/bookmarkService.js';

export const getLibrary = asyncHandler(async (req, res) => {
  const data = await bookmarkService.getUserLibrary(req.user._id);
  return ApiResponse.success(res, { message: 'Library loaded', data });
});

export const createFolder = asyncHandler(async (req, res) => {
  const folder = await bookmarkService.createFolder(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Folder created', data: { folder } });
});

export const deleteFolder = asyncHandler(async (req, res) => {
  const data = await bookmarkService.deleteFolder(req.user._id, req.params.folderId);
  return ApiResponse.success(res, { message: 'Folder deleted', data });
});

export const moveBookmark = asyncHandler(async (req, res) => {
  const bookmark = await bookmarkService.assignBookmarkFolder(
    req.user._id,
    req.params.noteId,
    req.body?.folderId
  );
  return ApiResponse.success(res, { message: 'Moved to folder', data: { bookmark } });
});

export const toggle = asyncHandler(async (req, res) => {
  const data = await bookmarkService.toggleBookmark(req.user._id, req.params.noteId, req.body?.folderId);
  return ApiResponse.success(res, { message: 'Bookmark updated', data });
});

export const saveReaderState = asyncHandler(async (req, res) => {
  const bookmark = await bookmarkService.updateReaderState(req.user._id, req.params.noteId, req.body);
  return ApiResponse.success(res, { message: 'Reader state saved', data: { bookmark } });
});

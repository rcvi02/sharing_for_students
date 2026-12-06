import fs from 'fs';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as noteService from '../services/noteService.js';
import { resolveLocalFilePath } from '../integrations/storage/storageService.js';

export const create = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user._id, req.body, req.file);
  return ApiResponse.success(res, { statusCode: 201, message: 'Note uploaded', data: { note } });
});

export const list = asyncHandler(async (req, res) => {
  const { notes, pagination } = await noteService.listNotes(req.query);
  return ApiResponse.success(res, { message: 'Notes fetched', data: { notes }, pagination });
});

export const suggestions = asyncHandler(async (req, res) => {
  const items = await noteService.getSearchSuggestions(req.query.q);
  return ApiResponse.success(res, { message: 'Suggestions loaded', data: { suggestions: items } });
});

export const facets = asyncHandler(async (_req, res) => {
  const data = await noteService.getNoteFacets();
  return ApiResponse.success(res, { message: 'Facets loaded', data });
});

export const recommendations = asyncHandler(async (req, res) => {
  const notes = await noteService.getRecommendedNotes(req.user._id);
  return ApiResponse.success(res, { message: 'Recommendations loaded', data: { notes } });
});

export const mine = asyncHandler(async (req, res) => {
  const notes = await noteService.getMyNotes(req.user._id);
  return ApiResponse.success(res, { message: 'Your notes loaded', data: { notes } });
});

export const getOne = asyncHandler(async (req, res) => {
  const note = await noteService.getNoteById(req.params.id, req.user?._id);
  return ApiResponse.success(res, { message: 'Note loaded', data: { note } });
});

export const update = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.params.id, req.user._id, req.body, req.file);
  return ApiResponse.success(res, { message: 'Note updated', data: { note } });
});

export const remove = asyncHandler(async (req, res) => {
  const data = await noteService.deleteNote(req.params.id, req.user);
  return ApiResponse.success(res, { message: 'Note deleted', data });
});

export const download = asyncHandler(async (req, res) => {
  const note = await noteService.recordDownloadAndGetNote(req.params.id, req.user?._id);
  const filePath = resolveLocalFilePath(note.fileUrl);
  if (!fs.existsSync(filePath)) {
    throw new ApiError(404, 'Stored file not found on server');
  }
  return res.download(filePath, note.fileName);
});

export const rate = asyncHandler(async (req, res) => {
  const data = await noteService.rateNote(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { message: 'Rating saved', data });
});

export const listComments = asyncHandler(async (req, res) => {
  const { comments, pagination } = await noteService.listNoteComments(req.params.id, req.query);
  return ApiResponse.success(res, { message: 'Comments fetched', data: { comments }, pagination });
});

export const addComment = asyncHandler(async (req, res) => {
  const comment = await noteService.addNoteComment(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Comment added', data: { comment } });
});

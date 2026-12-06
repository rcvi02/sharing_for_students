import Note from '../models/Note.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as aiService from '../integrations/ai/aiService.js';

export const summarize = asyncHandler(async (req, res) => {
  const { title, text, noteId } = req.body;
  let sourceText = text || '';
  let resolvedTitle = title || 'Study Material';

  if (noteId) {
    const note = await Note.findById(noteId);
    if (!note) throw new ApiError(404, 'Note not found');
    if (note.visibility === 'private' && note.authorId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Access denied to private note');
    }
    resolvedTitle = note.title;
    sourceText = note.extractedText || `${note.title}. ${note.description}`;
  }

  if (!sourceText.trim()) throw new ApiError(400, 'Provide text or a noteId to summarize');
  const data = await aiService.summarizeText({ title: resolvedTitle, text: sourceText });
  return ApiResponse.success(res, { message: 'Summary generated', data });
});

export const doubt = asyncHandler(async (req, res) => {
  const { question, subject, context } = req.body;
  if (!question?.trim()) throw new ApiError(400, 'Question is required');
  const data = await aiService.solveDoubt({ question, subject, context });
  return ApiResponse.success(res, { message: 'Solution generated', data });
});

export const generateMcqs = asyncHandler(async (req, res) => {
  const { topic, text, count } = req.body;
  if (!topic?.trim()) throw new ApiError(400, 'Topic is required');
  const data = await aiService.generateMcqs({ topic, text, count });
  return ApiResponse.success(res, { message: 'MCQs generated', data });
});

export const generateFlashcards = asyncHandler(async (req, res) => {
  const { topic, text, count } = req.body;
  if (!topic?.trim()) throw new ApiError(400, 'Topic is required');
  const data = await aiService.generateFlashcards({ topic, text, count });
  return ApiResponse.success(res, { message: 'Flashcards generated', data });
});

export const studyPlan = asyncHandler(async (req, res) => {
  const { subjects, hoursPerDay, examDate } = req.body;
  const data = await aiService.generateStudyPlan({ subjects, hoursPerDay, examDate });
  return ApiResponse.success(res, { message: 'Study plan generated', data });
});

export const docChat = asyncHandler(async (req, res) => {
  const { noteId, question } = req.body;
  if (!noteId || !question?.trim()) throw new ApiError(400, 'noteId and question are required');
  const note = await Note.findById(noteId);
  if (!note) throw new ApiError(404, 'Note not found');
  if (note.visibility === 'private' && note.authorId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Access denied to private note');
  }

  const data = await aiService.chatWithDocument({
    noteTitle: note.title,
    extractedText: note.extractedText || note.description || '',
    question,
  });
  return ApiResponse.success(res, { message: 'Document response generated', data });
});

import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as productivityService from '../services/productivityService.js';

export const listTasks = asyncHandler(async (req, res) => {
  const tasks = await productivityService.listTasks(req.user._id);
  return ApiResponse.success(res, { message: 'Tasks loaded', data: { tasks } });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await productivityService.createTask(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Task created', data: { task } });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await productivityService.updateTask(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { message: 'Task updated', data: { task } });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const data = await productivityService.deleteTask(req.params.id, req.user._id);
  return ApiResponse.success(res, { message: 'Task deleted', data });
});

export const listSessions = asyncHandler(async (req, res) => {
  const data = await productivityService.listSessions(req.user._id);
  return ApiResponse.success(res, { message: 'Study sessions loaded', data });
});

export const logSession = asyncHandler(async (req, res) => {
  const session = await productivityService.logSession(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Study session logged', data: { session } });
});

export const listFlashcards = asyncHandler(async (req, res) => {
  const decks = await productivityService.listFlashcardDecks(req.user._id);
  return ApiResponse.success(res, { message: 'Flashcard decks loaded', data: { decks } });
});

export const createFlashcardDeck = asyncHandler(async (req, res) => {
  const deck = await productivityService.createFlashcardDeck(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Flashcard deck created', data: { deck } });
});

export const leaderboard = asyncHandler(async (_req, res) => {
  const leaders = await productivityService.getLeaderboard();
  return ApiResponse.success(res, { message: 'Leaderboard loaded', data: { leaders } });
});

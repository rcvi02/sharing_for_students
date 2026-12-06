import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as quizService from '../services/quizService.js';

export const list = asyncHandler(async (req, res) => {
  const quizzes = await quizService.listQuizzes(req.query);
  return ApiResponse.success(res, { message: 'Quizzes loaded', data: { quizzes } });
});

export const create = asyncHandler(async (req, res) => {
  const quiz = await quizService.createQuiz(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Quiz created', data: { quiz } });
});

export const getForAttempt = asyncHandler(async (req, res) => {
  const data = await quizService.getQuizForAttempt(req.params.id);
  return ApiResponse.success(res, { message: 'Quiz ready', data });
});

export const submitAttempt = asyncHandler(async (req, res) => {
  const data = await quizService.submitQuizAttempt(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Quiz submitted', data });
});

export const myAnalytics = asyncHandler(async (req, res) => {
  const data = await quizService.getMyQuizAnalytics(req.user._id);
  return ApiResponse.success(res, { message: 'Quiz analytics loaded', data });
});

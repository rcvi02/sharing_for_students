import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as doubtService from '../services/doubtService.js';

export const list = asyncHandler(async (req, res) => {
  const { questions, pagination } = await doubtService.listQuestions(req.query);
  return ApiResponse.success(res, { message: 'Questions loaded', data: { questions }, pagination });
});

export const create = asyncHandler(async (req, res) => {
  const question = await doubtService.createQuestion(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Question posted', data: { question } });
});

export const detail = asyncHandler(async (req, res) => {
  const data = await doubtService.getQuestionDetail(req.params.id);
  return ApiResponse.success(res, { message: 'Question detail loaded', data });
});

export const addAnswer = asyncHandler(async (req, res) => {
  const answer = await doubtService.addAnswer(req.params.id, req.user._id, req.body.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Answer posted', data: { answer } });
});

export const voteAnswer = asyncHandler(async (req, res) => {
  const data = await doubtService.voteAnswer(req.params.answerId, req.user._id, req.body.vote);
  return ApiResponse.success(res, { message: 'Vote recorded', data });
});

export const acceptAnswer = asyncHandler(async (req, res) => {
  const data = await doubtService.acceptAnswer(req.params.id, req.params.answerId, req.user._id);
  return ApiResponse.success(res, { message: 'Answer marked as accepted', data });
});

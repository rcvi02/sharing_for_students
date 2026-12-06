import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as uniqueService from '../services/uniqueFeaturesService.js';

export const listDocs = asyncHandler(async (req, res) => {
  const docs = await uniqueService.listCollaborativeDocs(req.user._id);
  return ApiResponse.success(res, { message: 'Collaborative docs loaded', data: { docs } });
});

export const createDoc = asyncHandler(async (req, res) => {
  const doc = await uniqueService.createCollaborativeDoc(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Document created', data: { doc } });
});

export const updateDoc = asyncHandler(async (req, res) => {
  const doc = await uniqueService.updateCollaborativeDoc(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { message: 'Document saved', data: { doc } });
});

export const listRooms = asyncHandler(async (_req, res) => {
  const rooms = await uniqueService.listFocusRooms();
  return ApiResponse.success(res, { message: 'Focus rooms loaded', data: { rooms } });
});

export const createRoom = asyncHandler(async (req, res) => {
  const room = await uniqueService.createFocusRoom(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Focus room launched', data: { room } });
});

export const toggleJoinRoom = asyncHandler(async (req, res) => {
  const data = await uniqueService.toggleJoinFocusRoom(req.params.id, req.user._id);
  return ApiResponse.success(res, { message: 'Focus room updated', data });
});

export const examPrep = asyncHandler(async (req, res) => {
  const data = await uniqueService.getExamPrepBundle(req.user._id, req.query.subject || '');
  return ApiResponse.success(res, { message: 'Exam prep bundle loaded', data });
});

export const knowledgeGraph = asyncHandler(async (_req, res) => {
  const data = await uniqueService.getKnowledgeGraph();
  return ApiResponse.success(res, { message: 'Knowledge graph loaded', data });
});

export const mentorshipList = asyncHandler(async (req, res) => {
  const data = await uniqueService.listMentorsAndRequests(req.user._id);
  return ApiResponse.success(res, { message: 'Mentorship data loaded', data });
});

export const mentorshipRequest = asyncHandler(async (req, res) => {
  const request = await uniqueService.createMentorshipRequest(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Mentorship request sent', data: { request } });
});

export const mentorshipRespond = asyncHandler(async (req, res) => {
  const request = await uniqueService.respondMentorshipRequest(
    req.params.id,
    req.user._id,
    req.body.status
  );
  return ApiResponse.success(res, { message: 'Mentorship request updated', data: { request } });
});

export const portfolio = asyncHandler(async (req, res) => {
  const data = await uniqueService.getAcademicPortfolio(req.params.userId || req.user._id);
  return ApiResponse.success(res, { message: 'Portfolio loaded', data });
});

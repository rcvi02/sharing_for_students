import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as chatService from '../services/chatService.js';
import { buildPublicFileUrl } from '../integrations/storage/storageService.js';

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await chatService.listConversations(req.user._id);
  return ApiResponse.success(res, { message: 'Conversations loaded', data: { conversations } });
});

export const createConversation = asyncHandler(async (req, res) => {
  const conversation = await chatService.createOrGetConversation(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Conversation ready', data: { conversation } });
});

export const listMessages = asyncHandler(async (req, res) => {
  const { messages, pagination } = await chatService.getConversationMessages(
    req.params.id,
    req.user._id,
    req.query
  );
  return ApiResponse.success(res, { message: 'Messages loaded', data: { messages }, pagination });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const message = await chatService.sendMessage(req.params.id, req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Message sent', data: { message } });
});

export const uploadAttachment = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'File attachment is required');
  const fileUrl = buildPublicFileUrl(req.file.filename);
  const message = await chatService.sendMessage(req.params.id, req.user._id, {
    content: req.body?.content || `Shared file: ${req.file.originalname}`,
    attachments: [{ fileUrl, fileName: req.file.originalname, mimeType: req.file.mimetype }],
  });
  return ApiResponse.success(res, { statusCode: 201, message: 'File shared', data: { message } });
});

export const editMessage = asyncHandler(async (req, res) => {
  const message = await chatService.editMessage(req.params.id, req.user._id, req.body.content);
  return ApiResponse.success(res, { message: 'Message updated', data: { message } });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const scope = req.query.scope === 'me' ? 'me' : 'everyone';
  const message = await chatService.deleteMessage(req.params.id, req.user._id, scope);
  return ApiResponse.success(res, { message: 'Message deleted', data: { message } });
});

export const clearHistory = asyncHandler(async (req, res) => {
  const data = await chatService.clearChatHistory(req.params.id, req.user._id);
  return ApiResponse.success(res, { message: 'Chat history cleared', data });
});

export const toggleBlock = asyncHandler(async (req, res) => {
  const data = await chatService.toggleBlockConversation(req.params.id, req.user._id);
  return ApiResponse.success(res, { message: 'Conversation block status updated', data });
});

export const markRead = asyncHandler(async (req, res) => {
  const data = await chatService.markConversationRead(req.params.id, req.user._id);
  return ApiResponse.success(res, { message: 'Conversation marked read', data });
});

export const reactMessage = asyncHandler(async (req, res) => {
  const message = await chatService.reactToMessage(req.params.id, req.user._id, req.body?.emoji);
  return ApiResponse.success(res, { message: 'Reaction updated', data: { message } });
});

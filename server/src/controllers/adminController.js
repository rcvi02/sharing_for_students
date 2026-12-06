import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as adminService from '../services/adminService.js';

export const analytics = asyncHandler(async (_req, res) => {
  const data = await adminService.getPlatformAnalytics();
  return ApiResponse.success(res, { message: 'Analytics loaded', data });
});

export const users = asyncHandler(async (_req, res) => {
  const usersList = await adminService.listUsersForAdmin();
  return ApiResponse.success(res, { message: 'Users loaded', data: { users: usersList } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserByAdmin(req.user._id, req.params.id, req.body, req.ip);
  return ApiResponse.success(res, { message: 'User updated', data: { user } });
});

export const submitReport = asyncHandler(async (req, res) => {
  const report = await adminService.createReport(req.user._id, req.body);
  return ApiResponse.success(res, { statusCode: 201, message: 'Report submitted', data: { report } });
});

export const reports = asyncHandler(async (_req, res) => {
  const list = await adminService.listReports();
  return ApiResponse.success(res, { message: 'Reports loaded', data: { reports: list } });
});

export const resolveReport = asyncHandler(async (req, res) => {
  const report = await adminService.resolveReport(req.user._id, req.params.id, req.body.status, req.ip);
  return ApiResponse.success(res, { message: 'Report updated', data: { report } });
});

export const taxonomy = asyncHandler(async (_req, res) => {
  const data = await adminService.getTaxonomy();
  return ApiResponse.success(res, { message: 'Taxonomy loaded', data });
});

export const createSubject = asyncHandler(async (req, res) => {
  const subject = await adminService.createSubject(req.user._id, req.body, req.ip);
  return ApiResponse.success(res, { statusCode: 201, message: 'Subject added', data: { subject } });
});

export const createUniversity = asyncHandler(async (req, res) => {
  const university = await adminService.createUniversity(req.user._id, req.body, req.ip);
  return ApiResponse.success(res, { statusCode: 201, message: 'University added', data: { university } });
});

export const auditLogs = asyncHandler(async (_req, res) => {
  const logs = await adminService.listAuditLogs();
  return ApiResponse.success(res, { message: 'Audit logs loaded', data: { logs } });
});

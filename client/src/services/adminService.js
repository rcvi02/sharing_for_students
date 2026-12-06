import api from './api.js';

export const adminService = {
  getAnalytics: () => api.get('/admin/analytics').then((r) => r.data),
  listUsers: () => api.get('/admin/users').then((r) => r.data),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload).then((r) => r.data),
  listReports: () => api.get('/admin/reports').then((r) => r.data),
  resolveReport: (id, status) => api.patch(`/admin/reports/${id}`, { status }).then((r) => r.data),
  submitReport: (payload) => api.post('/reports', payload).then((r) => r.data),
  getTaxonomy: () => api.get('/taxonomy').then((r) => r.data),
  createSubject: (payload) => api.post('/admin/subjects', payload).then((r) => r.data),
  createUniversity: (payload) => api.post('/admin/universities', payload).then((r) => r.data),
  listAuditLogs: () => api.get('/admin/audit-logs').then((r) => r.data),
};

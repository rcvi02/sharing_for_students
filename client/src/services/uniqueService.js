import api from './api.js';

export const uniqueService = {
  listCollabDocs: () => api.get('/unique/collab-docs').then((r) => r.data),
  createCollabDoc: (payload) => api.post('/unique/collab-docs', payload).then((r) => r.data),
  updateCollabDoc: (id, payload) => api.put(`/unique/collab-docs/${id}`, payload).then((r) => r.data),

  listFocusRooms: () => api.get('/unique/focus-rooms').then((r) => r.data),
  createFocusRoom: (payload) => api.post('/unique/focus-rooms', payload).then((r) => r.data),
  toggleJoinFocusRoom: (id) => api.post(`/unique/focus-rooms/${id}/join`).then((r) => r.data),

  getExamPrep: (subject = '') =>
    api.get('/unique/exam-prep', { params: { subject } }).then((r) => r.data),

  getKnowledgeGraph: () => api.get('/unique/knowledge-graph').then((r) => r.data),

  listMentorship: () => api.get('/unique/mentorship').then((r) => r.data),
  requestMentorship: (payload) => api.post('/unique/mentorship', payload).then((r) => r.data),
  respondMentorship: (id, status) =>
    api.patch(`/unique/mentorship/${id}`, { status }).then((r) => r.data),

  getPortfolio: (userId = '') =>
    api.get(`/unique/portfolio${userId ? `/${userId}` : ''}`).then((r) => r.data),
};

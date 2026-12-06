import api from './api.js';

export const communityService = {
  listGroups: (params) => api.get('/groups', { params }).then((r) => r.data),
  createGroup: (payload) => api.post('/groups', payload).then((r) => r.data),
  getGroupDetail: (id) => api.get(`/groups/${id}`).then((r) => r.data),
  toggleJoinGroup: (id) => api.post(`/groups/${id}/join`).then((r) => r.data),
  addAnnouncement: (id, payload) =>
    api.post(`/groups/${id}/announcements`, payload).then((r) => r.data),
  addEvent: (id, payload) => api.post(`/groups/${id}/events`, payload).then((r) => r.data),

  listQuestions: (params) => api.get('/doubts', { params }).then((r) => r.data),
  createQuestion: (payload) => api.post('/doubts', payload).then((r) => r.data),
  getQuestionDetail: (id) => api.get(`/doubts/${id}`).then((r) => r.data),
  addAnswer: (id, body) => api.post(`/doubts/${id}/answers`, { body }).then((r) => r.data),
  voteAnswer: (qId, aId, vote) =>
    api.post(`/doubts/${qId}/answers/${aId}/vote`, { vote }).then((r) => r.data),
  acceptAnswer: (qId, aId) =>
    api.post(`/doubts/${qId}/answers/${aId}/accept`).then((r) => r.data),

  listConversations: () => api.get('/chat/conversations').then((r) => r.data),
  createConversation: (payload) => api.post('/chat/conversations', payload).then((r) => r.data),
  listMessages: (convoId, params) =>
    api.get(`/chat/conversations/${convoId}/messages`, { params }).then((r) => r.data),
  sendMessage: (convoId, payload) =>
    api.post(`/chat/conversations/${convoId}/messages`, payload).then((r) => r.data),
  uploadAttachment: (convoId, formData) =>
    api
      .post(`/chat/conversations/${convoId}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  editMessage: (msgId, content) =>
    api.patch(`/chat/messages/${msgId}`, { content }).then((r) => r.data),
  reactMessage: (msgId, emoji) =>
    api.post(`/chat/messages/${msgId}/react`, { emoji }).then((r) => r.data),
  deleteMessage: (msgId, scope = 'everyone') =>
    api.delete(`/chat/messages/${msgId}`, { params: { scope } }).then((r) => r.data),
  clearChatHistory: (convoId) =>
    api.delete(`/chat/conversations/${convoId}/messages`).then((r) => r.data),
  toggleBlockConversation: (convoId) =>
    api.post(`/chat/conversations/${convoId}/block`).then((r) => r.data),
  markConversationRead: (convoId) =>
    api.post(`/chat/conversations/${convoId}/read`).then((r) => r.data),

  listNotifications: () => api.get('/notifications').then((r) => r.data),
  markAllNotificationsRead: () => api.patch('/notifications/read-all').then((r) => r.data),
};

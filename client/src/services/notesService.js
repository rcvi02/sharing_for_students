import api from './api.js';

export const notesService = {
  list: (params) => api.get('/notes', { params }).then((r) => r.data),
  facets: () => api.get('/notes/facets').then((r) => r.data),
  suggestions: (q) => api.get('/notes/suggestions', { params: { q } }).then((r) => r.data),
  recommendations: () => api.get('/notes/recommendations').then((r) => r.data),
  mine: () => api.get('/notes/mine').then((r) => r.data),
  getOne: (id) => api.get(`/notes/${id}`).then((r) => r.data),
  create: (formData) =>
    api
      .post('/notes', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  update: (id, formData) =>
    api
      .put(`/notes/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  remove: (id) => api.delete(`/notes/${id}`).then((r) => r.data),
  rate: (id, payload) => api.post(`/notes/${id}/rate`, payload).then((r) => r.data),
  listComments: (id, params) => api.get(`/notes/${id}/comments`, { params }).then((r) => r.data),
  addComment: (id, payload) => api.post(`/notes/${id}/comments`, payload).then((r) => r.data),
  getLibrary: () => api.get('/bookmarks').then((r) => r.data),
  createFolder: (payload) => api.post('/bookmarks/folders', payload).then((r) => r.data),
  deleteFolder: (folderId) => api.delete(`/bookmarks/folders/${folderId}`).then((r) => r.data),
  moveBookmarkToFolder: (noteId, folderId) =>
    api.patch(`/bookmarks/${noteId}/folder`, { folderId }).then((r) => r.data),
  toggleBookmark: (noteId, folderId) =>
    api.post(`/bookmarks/${noteId}`, { folderId }).then((r) => r.data),
  saveReaderState: (noteId, payload) =>
    api.put(`/bookmarks/${noteId}/reader`, payload).then((r) => r.data),
};

import api from './api.js';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  demoLogin: (role = 'student') => api.post('/auth/demo-login', { role }).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }).then((r) => r.data),
  resendVerification: () => api.post('/auth/resend-verification').then((r) => r.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
  getMyProfile: () => api.get('/profiles/me').then((r) => r.data),
  updateMyProfile: (payload) => api.put('/profiles/me', payload).then((r) => r.data),
  uploadAvatar: (formData) =>
    api
      .post('/profiles/me/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  uploadCover: (formData) =>
    api
      .post('/profiles/me/cover', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  getPublicProfile: (userId) => api.get(`/profiles/${userId}`).then((r) => r.data),
  toggleFollow: (userId) => api.post(`/profiles/${userId}/follow`).then((r) => r.data),
  getStudyMatches: () => api.get('/profiles/match').then((r) => r.data),
};

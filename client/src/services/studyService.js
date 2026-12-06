import api from './api.js';

export const studyService = {
  listQuizzes: (params) => api.get('/quizzes', { params }).then((r) => r.data),
  createQuiz: (payload) => api.post('/quizzes', payload).then((r) => r.data),
  getQuizForAttempt: (id) => api.get(`/quizzes/${id}`).then((r) => r.data),
  submitQuizAttempt: (id, payload) => api.post(`/quizzes/${id}/attempt`, payload).then((r) => r.data),
  getQuizAnalytics: () => api.get('/quizzes/attempts/me').then((r) => r.data),

  listTasks: () => api.get('/planner/tasks').then((r) => r.data),
  createTask: (payload) => api.post('/planner/tasks', payload).then((r) => r.data),
  updateTask: (id, payload) => api.patch(`/planner/tasks/${id}`, payload).then((r) => r.data),
  deleteTask: (id) => api.delete(`/planner/tasks/${id}`).then((r) => r.data),

  listSessions: () => api.get('/planner/sessions').then((r) => r.data),
  logSession: (payload) => api.post('/planner/sessions', payload).then((r) => r.data),

  listFlashcards: () => api.get('/flashcards').then((r) => r.data),
  createFlashcardDeck: (payload) => api.post('/flashcards', payload).then((r) => r.data),

  getLeaderboard: () => api.get('/leaderboard').then((r) => r.data),

  aiSummarize: (payload) => api.post('/ai/summarize', payload).then((r) => r.data),
  aiDoubt: (payload) => api.post('/ai/doubt', payload).then((r) => r.data),
  aiGenerateMcqs: (payload) => api.post('/ai/generate-mcqs', payload).then((r) => r.data),
  aiGenerateFlashcards: (payload) => api.post('/ai/generate-flashcards', payload).then((r) => r.data),
  aiStudyPlan: (payload) => api.post('/ai/study-plan', payload).then((r) => r.data),
  aiDocChat: (payload) => api.post('/ai/doc-chat', payload).then((r) => r.data),
};

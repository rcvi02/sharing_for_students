export const XP_REWARDS = Object.freeze({
  UPLOAD_NOTE: 30,
  ASK_DOUBT: 10,
  ANSWER_DOUBT: 20,
  ACCEPTED_ANSWER: 40,
  COMPLETE_QUIZ: 25,
  STUDY_SESSION: 15,
  CREATE_GROUP: 25,
});

export const BADGE_DEFINITIONS = Object.freeze([
  { code: 'FIRST_NOTE', title: 'Knowledge Sharer', description: 'Uploaded your first study note', minXp: 0 },
  { code: 'HELPFUL_PEER', title: 'Helpful Peer', description: 'Had an answer accepted in Doubt Solving', minXp: 50 },
  { code: 'QUIZ_MASTER', title: 'Quiz Master', description: 'Completed 5+ practice quizzes', minXp: 150 },
  { code: 'SCHOLAR', title: 'StudySphere Scholar', description: 'Earned 500+ academic XP', minXp: 500 },
]);

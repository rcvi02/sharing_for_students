import Quiz from '../models/Quiz.js';
import QuizQuestion from '../models/QuizQuestion.js';
import QuizAttempt from '../models/QuizAttempt.js';
import { ApiError } from '../utils/ApiError.js';
import { awardXp } from '../helpers/xpHelper.js';
import { XP_REWARDS } from '../constants/gamification.js';

export async function listQuizzes(query = {}) {
  const filter = { isPublished: true };
  if (query.subject) filter.subject = new RegExp(query.subject, 'i');
  return Quiz.find(filter).populate('creatorId', 'name role').sort({ createdAt: -1 });
}

export async function createQuiz(userId, payload) {
  const { questions, ...quizMeta } = payload;
  const quiz = await Quiz.create({
    ...quizMeta,
    creatorId: userId,
    questionsCount: questions.length,
  });

  await QuizQuestion.insertMany(
    questions.map((q) => ({
      ...q,
      quizId: quiz._id,
    }))
  );

  return quiz;
}

export async function getQuizForAttempt(quizId) {
  const quiz = await Quiz.findById(quizId).populate('creatorId', 'name role');
  if (!quiz) throw new ApiError(404, 'Quiz not found');

  let questions = await QuizQuestion.find({ quizId }).select('-correctIndex -explanation');
  if (quiz.randomizeQuestions) {
    questions = questions.sort(() => Math.random() - 0.5);
  }
  return { quiz, questions };
}

export async function submitQuizAttempt(quizId, userId, { answers, timeTakenSeconds, challengedBy }) {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) throw new ApiError(404, 'Quiz not found');

  const questions = await QuizQuestion.find({ quizId });
  const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

  let score = 0;
  let maxScore = 0;
  let correctCount = 0;

  const evaluated = [];
  for (const q of questions) {
    maxScore += q.marks;
    const submitted = answers.find((a) => a.questionId === q._id.toString());
    const selectedIndex = submitted ? submitted.selectedIndex : -1;
    const isCorrect = selectedIndex === q.correctIndex;

    if (selectedIndex >= 0) {
      if (isCorrect) {
        score += q.marks;
        correctCount += 1;
      } else if (quiz.negativeMarking > 0) {
        score -= quiz.negativeMarking;
      }
    }

    evaluated.push({
      questionId: q._id,
      selectedIndex,
      isCorrect,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    });
  }

  score = Math.max(0, Number(score.toFixed(2)));
  const accuracy = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;

  const attempt = await QuizAttempt.create({
    quizId,
    userId,
    answers: evaluated.map(({ questionId, selectedIndex, isCorrect }) => ({
      questionId,
      selectedIndex,
      isCorrect,
    })),
    score,
    maxScore,
    accuracy,
    timeTakenSeconds,
    challengedBy: challengedBy || null,
  });

  quiz.attemptsCount += 1;
  await quiz.save();

  const totalAttempts = await QuizAttempt.countDocuments({ userId });
  await awardXp(userId, XP_REWARDS.COMPLETE_QUIZ, totalAttempts >= 5 ? 'QUIZ_MASTER' : null);

  return { attempt, breakdown: evaluated };
}

export async function getMyQuizAnalytics(userId) {
  const attempts = await QuizAttempt.find({ userId })
    .populate('quizId', 'title subject durationMinutes')
    .sort({ createdAt: -1 })
    .limit(20);

  const bySubject = {};
  for (const att of attempts) {
    const subject = att.quizId?.subject || 'General';
    if (!bySubject[subject]) bySubject[subject] = { totalAccuracy: 0, count: 0 };
    bySubject[subject].totalAccuracy += att.accuracy;
    bySubject[subject].count += 1;
  }

  const weakTopics = Object.entries(bySubject)
    .map(([subject, stat]) => ({
      subject,
      averageAccuracy: Math.round(stat.totalAccuracy / stat.count),
      attempts: stat.count,
    }))
    .sort((a, b) => a.averageAccuracy - b.averageAccuracy);

  return { attempts, weakTopics };
}

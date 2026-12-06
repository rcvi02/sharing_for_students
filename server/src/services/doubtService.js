import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import { ApiError } from '../utils/ApiError.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { awardXp } from '../helpers/xpHelper.js';
import { XP_REWARDS } from '../constants/gamification.js';
import { createNotification } from './notificationService.js';

export async function listQuestions(query = {}) {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = {};
  if (query.subject) filter.subject = new RegExp(query.subject, 'i');
  if (query.q?.trim()) {
    const regex = new RegExp(query.q.trim(), 'i');
    filter.$or = [{ title: regex }, { body: regex }, { subject: regex }, { tags: regex }];
  }

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .populate('authorId', 'name role xp')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Question.countDocuments(filter),
  ]);

  return { questions, pagination: buildPaginationMeta({ page, limit, total }) };
}

export async function createQuestion(userId, payload) {
  const question = await Question.create({ ...payload, authorId: userId });
  await awardXp(userId, XP_REWARDS.ASK_DOUBT);
  return question.populate('authorId', 'name role xp');
}

export async function getQuestionDetail(questionId) {
  const question = await Question.findById(questionId).populate('authorId', 'name role xp');
  if (!question) throw new ApiError(404, 'Question not found');

  question.viewsCount += 1;
  await question.save();

  const answers = await Answer.find({ questionId })
    .populate('authorId', 'name role xp')
    .sort({ isAccepted: -1, createdAt: 1 });

  return { question, answers };
}

export async function addAnswer(questionId, userId, body) {
  const question = await Question.findById(questionId);
  if (!question) throw new ApiError(404, 'Question not found');

  const answer = await Answer.create({ questionId, authorId: userId, body });
  question.answersCount += 1;
  await question.save();

  await awardXp(userId, XP_REWARDS.ANSWER_DOUBT);
  if (question.authorId.toString() !== userId.toString()) {
    await createNotification({
      userId: question.authorId,
      type: 'doubt',
      title: 'New Answer to Your Doubt',
      message: `Someone answered: "${question.title.slice(0, 60)}"`,
      link: '/doubts',
    });
  }
  return answer.populate('authorId', 'name role xp');
}

export async function voteAnswer(answerId, userId, vote) {
  const answer = await Answer.findById(answerId);
  if (!answer) throw new ApiError(404, 'Answer not found');

  const uid = userId.toString();
  answer.upvotes = answer.upvotes.filter((id) => id.toString() !== uid);
  answer.downvotes = answer.downvotes.filter((id) => id.toString() !== uid);

  if (vote === 'up') answer.upvotes.push(userId);
  if (vote === 'down') answer.downvotes.push(userId);

  await answer.save();
  return { upvotesCount: answer.upvotes.length, downvotesCount: answer.downvotes.length };
}

export async function acceptAnswer(questionId, answerId, userId) {
  const question = await Question.findById(questionId);
  if (!question) throw new ApiError(404, 'Question not found');
  if (question.authorId.toString() !== userId.toString()) {
    throw new ApiError(403, 'Only the question author can accept an answer');
  }

  const answer = await Answer.findOne({ _id: answerId, questionId });
  if (!answer) throw new ApiError(404, 'Answer not found');

  await Answer.updateMany({ questionId }, { isAccepted: false });
  answer.isAccepted = true;
  await answer.save();

  question.acceptedAnswerId = answer._id;
  await question.save();

  await awardXp(answer.authorId, XP_REWARDS.ACCEPTED_ANSWER, 'HELPFUL_PEER');
  await createNotification({
    userId: answer.authorId,
    type: 'doubt',
    title: 'Your Answer Was Accepted! (+40 XP)',
    message: `Your explanation on "${question.title.slice(0, 60)}" was marked accepted.`,
    link: '/doubts',
  });
  return { acceptedAnswerId: answer._id };
}

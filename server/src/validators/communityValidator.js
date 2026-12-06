import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().trim().min(3).max(100),
  description: z.string().trim().max(1000).optional().default(''),
  subject: z.string().trim().max(80).optional().default(''),
  university: z.string().trim().max(120).optional().default(''),
  visibility: z.enum(['public', 'private']).optional().default('public'),
});

export const groupAnnouncementSchema = z.object({
  title: z.string().trim().min(2).max(120),
  content: z.string().trim().min(2).max(2000),
});

export const groupEventSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(800).optional().default(''),
  scheduledAt: z.string().min(4),
  meetingLink: z.string().trim().max(300).optional().default(''),
});

export const createQuestionSchema = z.object({
  title: z.string().trim().min(6).max(200),
  body: z.string().trim().min(10).max(6000),
  subject: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim().max(30)).max(8).optional().default([]),
});

export const createAnswerSchema = z.object({
  body: z.string().trim().min(2).max(6000),
});

export const voteAnswerSchema = z.object({
  vote: z.enum(['up', 'down']),
});

export const createConversationSchema = z.object({
  type: z.enum(['direct', 'group']).optional().default('direct'),
  name: z.string().trim().max(80).optional().default(''),
  participantIds: z.array(z.string().min(10)).min(1),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1).max(4000),
  replyToId: z.string().optional().nullable(),
});

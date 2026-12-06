import { z } from 'zod';

export const createQuizSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().max(600).optional().default(''),
  subject: z.string().trim().min(2).max(80),
  semester: z.string().trim().max(30).optional().default(''),
  durationMinutes: z.number().int().min(1).max(180).optional().default(15),
  negativeMarking: z.number().min(0).max(2).optional().default(0),
  randomizeQuestions: z.boolean().optional().default(false),
  questions: z
    .array(
      z.object({
        prompt: z.string().trim().min(3).max(1000),
        options: z.array(z.string().trim().min(1)).min(2).max(6),
        correctIndex: z.number().int().min(0).max(5),
        explanation: z.string().trim().max(1000).optional().default(''),
        marks: z.number().int().min(1).max(10).optional().default(1),
      })
    )
    .min(1, 'At least 1 question is required'),
});

export const submitQuizAttemptSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().min(10),
      selectedIndex: z.number().int().min(-1).max(5),
    })
  ),
  timeTakenSeconds: z.number().int().min(0).optional().default(0),
  challengedBy: z.string().optional().nullable(),
});

export const createFlashcardDeckSchema = z.object({
  title: z.string().trim().min(2).max(140),
  subject: z.string().trim().max(80).optional().default('General'),
  visibility: z.enum(['public', 'private']).optional().default('private'),
  cards: z
    .array(
      z.object({
        front: z.string().trim().min(1).max(600),
        back: z.string().trim().min(1).max(1200),
      })
    )
    .min(1),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(160),
  subject: z.string().trim().max(80).optional().default('General'),
  dueDate: z.string().optional().nullable(),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
  isExam: z.boolean().optional().default(false),
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  revisionCount: z.number().int().min(0).optional(),
});

export const createSessionSchema = z.object({
  mode: z.enum(['pomodoro', 'deep_work', 'focus_room']).optional().default('pomodoro'),
  durationMinutes: z.number().int().min(1).max(360),
  subject: z.string().trim().max(80).optional().default('General'),
});

export const createReportSchema = z.object({
  targetType: z.enum(['note', 'question', 'answer', 'comment', 'conversation', 'user', 'group']),
  targetId: z.string().min(10),
  reason: z.string().trim().min(3).max(200),
  details: z.string().trim().max(1000).optional().default(''),
});

import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z.string().trim().min(3, 'Title is too short').max(160),
  description: z.string().trim().max(2000).optional().default(''),
  subject: z.string().trim().min(2, 'Subject is required').max(80),
  topic: z.string().trim().max(120).optional().default(''),
  university: z.string().trim().max(120).optional().default(''),
  branch: z.string().trim().max(80).optional().default(''),
  semester: z.string().trim().max(30).optional().default(''),
  unit: z.string().trim().max(40).optional().default(''),
  tags: z
    .union([z.array(z.string().trim()), z.string()])
    .optional()
    .transform((val) => {
      if (Array.isArray(val)) return val.filter(Boolean).slice(0, 12);
      if (typeof val === 'string') {
        return val
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
          .slice(0, 12);
      }
      return [];
    }),
  visibility: z.enum(['public', 'private']).optional().default('public'),
  isPyq: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === 'true'),
});

export const updateNoteSchema = createNoteSchema.partial();

export const rateNoteSchema = z.object({
  score: z.number().int().min(1).max(5),
  review: z.string().trim().max(600).optional().default(''),
});

export const commentNoteSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(1500),
  parentId: z.string().optional().nullable(),
});

export const createFolderSchema = z.object({
  name: z.string().trim().min(1).max(80),
  color: z.string().trim().max(20).optional(),
  description: z.string().trim().max(300).optional(),
});

export const readerProgressSchema = z.object({
  lastPage: z.number().int().min(1).optional(),
  bookmarkedPages: z.array(z.number().int().min(1)).optional(),
  annotations: z
    .array(
      z.object({
        page: z.number().int().min(1),
        text: z.string().max(1000).optional().default(''),
        note: z.string().min(1).max(1000),
        color: z.string().max(20).optional(),
      })
    )
    .optional(),
});

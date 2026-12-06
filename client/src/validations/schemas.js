import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  university: z.string().optional(),
  branch: z.string().optional(),
  semester: z.string().optional(),
});

export const uploadNoteSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  subject: z.string().min(2, 'Subject is required'),
  topic: z.string().optional(),
  description: z.string().optional(),
  university: z.string().optional(),
  branch: z.string().optional(),
  semester: z.string().optional(),
  tags: z.string().optional(),
  visibility: z.enum(['public', 'private']).default('public'),
  isPyq: z.boolean().default(false),
});

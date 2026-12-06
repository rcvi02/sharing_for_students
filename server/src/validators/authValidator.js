import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Z]/, 'Password must include an uppercase letter')
    .regex(/[0-9]/, 'Password must include a number'),
  university: z.string().trim().max(120).optional(),
  branch: z.string().trim().max(80).optional(),
  semester: z.string().trim().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const emailOnlySchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

export const tokenOnlySchema = z.object({
  token: z.string().min(10, 'Invalid token'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100),
});

export const googleAuthSchema = z.object({
  idToken: z.string().min(10, 'Google credential is required'),
});

import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatarUrl: z.string().trim().max(500).optional(),
  coverUrl: z.string().trim().max(500).optional(),
  university: z.string().trim().max(120).optional(),
  college: z.string().trim().max(120).optional(),
  course: z.string().trim().max(80).optional(),
  branch: z.string().trim().max(80).optional(),
  semester: z.string().trim().max(30).optional(),
  interests: z.array(z.string().trim().max(40)).max(15).optional(),
  bio: z.string().trim().max(500).optional(),
  socialLinks: z
    .object({
      github: z.string().trim().max(200).optional(),
      linkedin: z.string().trim().max(200).optional(),
      website: z.string().trim().max(200).optional(),
    })
    .optional(),
});

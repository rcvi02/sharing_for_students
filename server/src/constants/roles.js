export const ROLES = Object.freeze({
  STUDENT: 'student',
  MENTOR: 'mentor',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
});

export const ALL_ROLES = Object.values(ROLES);
export const ADMIN_ROLES = [ROLES.ADMIN, ROLES.MODERATOR];

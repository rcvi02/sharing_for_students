import User from '../models/User.js';
import Profile from '../models/Profile.js';
import { BADGE_DEFINITIONS } from '../constants/gamification.js';

/**
 * Awards XP to a user and updates daily streak + milestone badges.
 */
export async function awardXp(userId, amount, badgeCode = null) {
  const user = await User.findById(userId);
  if (!user) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (user.lastActiveDate) {
    const last = new Date(user.lastActiveDate);
    const lastDay = new Date(last.getFullYear(), last.getMonth(), last.getDate());
    const diffDays = Math.round((today - lastDay) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      user.streakCount += 1;
    } else if (diffDays > 1) {
      user.streakCount = 1;
    }
  } else {
    user.streakCount = 1;
  }

  user.lastActiveDate = now;
  user.xp += amount;
  await user.save();

  const profile = await Profile.findOne({ userId });
  if (profile) {
    const existingCodes = new Set(profile.badges.map((b) => b.code));
    for (const def of BADGE_DEFINITIONS) {
      const shouldAward =
        (badgeCode && def.code === badgeCode) || (def.minXp > 0 && user.xp >= def.minXp);
      if (shouldAward && !existingCodes.has(def.code)) {
        profile.badges.push({ code: def.code, title: def.title });
        existingCodes.add(def.code);
      }
    }
    await profile.save();
  }

  return user;
}

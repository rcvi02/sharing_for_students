import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ALL_ROLES, ROLES } from '../constants/roles.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, select: false },
    googleId: { type: String, sparse: true, index: true },
    role: { type: String, enum: ALL_ROLES, default: ROLES.STUDENT, index: true },
    isVerified: { type: Boolean, default: false },
    verificationTokenHash: { type: String, select: false },
    verificationTokenExpiresAt: { type: Date, select: false },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
    isBlocked: { type: Boolean, default: false, index: true },
    xp: { type: Number, default: 0, min: 0, index: true },
    streakCount: { type: Number, default: 0, min: 0 },
    lastActiveDate: { type: Date },
    notificationPreferences: {
      inApp: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
      chat: { type: Boolean, default: true },
      groups: { type: Boolean, default: true },
      studyReminders: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function hashPassword(rawPassword) {
  return bcrypt.hash(rawPassword, 12);
};

export default mongoose.model('User', userSchema);

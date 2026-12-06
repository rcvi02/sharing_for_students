import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    avatarUrl: { type: String, default: '' },
    coverUrl: { type: String, default: '' },
    university: { type: String, trim: true, default: '', index: true },
    college: { type: String, trim: true, default: '' },
    course: { type: String, trim: true, default: '' },
    branch: { type: String, trim: true, default: '', index: true },
    semester: { type: String, trim: true, default: '', index: true },
    interests: [{ type: String, trim: true }],
    bio: { type: String, trim: true, maxlength: 500, default: '' },
    socialLinks: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    followersCount: { type: Number, default: 0, min: 0 },
    followingCount: { type: Number, default: 0, min: 0 },
    badges: [
      {
        code: String,
        title: String,
        awardedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);

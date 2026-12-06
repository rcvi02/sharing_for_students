import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'Award' },
    xpReward: { type: Number, default: 25 },
    criteria: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Achievement', achievementSchema);

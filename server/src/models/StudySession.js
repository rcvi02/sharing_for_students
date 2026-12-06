import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mode: { type: String, enum: ['pomodoro', 'deep_work', 'focus_room'], default: 'pomodoro' },
    durationMinutes: { type: Number, required: true, min: 1, max: 360 },
    subject: { type: String, trim: true, default: 'General' },
    completedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('StudySession', studySessionSchema);

import mongoose from 'mongoose';

const focusRoomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    subject: { type: String, trim: true, default: 'Deep Work' },
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    pomodoroMinutes: { type: Number, default: 25, min: 5, max: 120 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('FocusRoom', focusRoomSchema);

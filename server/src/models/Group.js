import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    subject: { type: String, trim: true, default: '', index: true },
    university: { type: String, trim: true, default: '' },
    visibility: { type: String, enum: ['public', 'private'], default: 'public', index: true },
    coverUrl: { type: String, default: '' },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    membersCount: { type: Number, default: 1, min: 0 },
    announcements: [
      {
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        title: String,
        content: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    events: [
      {
        creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        title: String,
        description: String,
        scheduledAt: Date,
        meetingLink: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    challenges: [
      {
        title: String,
        targetMinutes: Number,
        endsAt: Date,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Group', groupSchema);

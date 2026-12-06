import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, trim: true, maxlength: 600, default: '' },
  },
  { timestamps: true }
);

ratingSchema.index({ userId: 1, noteId: 1 }, { unique: true });

export default mongoose.model('Rating', ratingSchema);

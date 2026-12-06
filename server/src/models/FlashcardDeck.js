import mongoose from 'mongoose';

const flashcardDeckSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    subject: { type: String, trim: true, default: 'General', index: true },
    visibility: { type: String, enum: ['public', 'private'], default: 'private' },
    cards: [
      {
        front: { type: String, required: true, trim: true, maxlength: 600 },
        back: { type: String, required: true, trim: true, maxlength: 1200 },
        masteryLevel: { type: Number, default: 0, min: 0, max: 5 },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('FlashcardDeck', flashcardDeckSchema);

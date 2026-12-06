import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
  {
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    subject: { type: String, required: true, trim: true, index: true },
    semester: { type: String, trim: true, default: '' },
    durationMinutes: { type: Number, default: 15, min: 1, max: 180 },
    negativeMarking: { type: Number, default: 0, min: 0, max: 2 },
    randomizeQuestions: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    questionsCount: { type: Number, default: 0, min: 0 },
    attemptsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Quiz', quizSchema);

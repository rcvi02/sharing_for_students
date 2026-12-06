import mongoose from 'mongoose';

const quizQuestionSchema = new mongoose.Schema(
  {
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
    prompt: { type: String, required: true, trim: true, maxlength: 1000 },
    options: {
      type: [{ type: String, required: true, trim: true }],
      validate: [(v) => v.length >= 2 && v.length <= 6, 'Questions must have 2 to 6 options'],
    },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, trim: true, default: '' },
    marks: { type: Number, default: 1, min: 1 },
  },
  { timestamps: true }
);

export default mongoose.model('QuizQuestion', quizQuestionSchema);

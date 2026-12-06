import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 6, maxlength: 200 },
    body: { type: String, required: true, trim: true, maxlength: 6000 },
    subject: { type: String, required: true, trim: true, index: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    images: [{ type: String }],
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    acceptedAnswerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null },
    viewsCount: { type: Number, default: 0, min: 0 },
    answersCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

questionSchema.index({ title: 'text', body: 'text', subject: 'text', tags: 'text' });

export default mongoose.model('Question', questionSchema);

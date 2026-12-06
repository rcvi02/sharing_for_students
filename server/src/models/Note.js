import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    subject: { type: String, required: true, trim: true, index: true },
    topic: { type: String, trim: true, default: '' },
    university: { type: String, trim: true, default: '', index: true },
    branch: { type: String, trim: true, default: '', index: true },
    semester: { type: String, trim: true, default: '', index: true },
    unit: { type: String, trim: true, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileType: {
      type: String,
      enum: ['pdf', 'docx', 'pptx', 'spreadsheet', 'text', 'code', 'image', 'archive', 'audio', 'video', 'other'],
      required: true,
    },
    fileSize: { type: Number, required: true, min: 1 },
    thumbnailUrl: { type: String, default: '' },
    extractedText: { type: String, default: '' },
    visibility: { type: String, enum: ['public', 'private'], default: 'public', index: true },
    isPyq: { type: Boolean, default: false, index: true },
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'removed'],
      default: 'approved',
      index: true,
    },
    viewCount: { type: Number, default: 0, min: 0 },
    downloadCount: { type: Number, default: 0, min: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    ratingsCount: { type: Number, default: 0, min: 0 },
    qualityScore: { type: Number, default: 60, min: 0, max: 100 },
  },
  { timestamps: true }
);

noteSchema.index(
  { title: 'text', description: 'text', subject: 'text', topic: 'text', tags: 'text', extractedText: 'text' },
  { weights: { title: 10, subject: 6, topic: 5, tags: 4, description: 2, extractedText: 1 } }
);
noteSchema.index({ visibility: 1, moderationStatus: 1, createdAt: -1 });
noteSchema.index({ downloadCount: -1, averageRating: -1 });

export default mongoose.model('Note', noteSchema);

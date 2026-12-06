import mongoose from 'mongoose';

const noteFolderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    color: { type: String, default: '#3B5B8C' },
    description: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

noteFolderSchema.index({ userId: 1, name: 1 }, { unique: true });

export default mongoose.model('NoteFolder', noteFolderSchema);

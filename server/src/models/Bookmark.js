import mongoose from 'mongoose';

const annotationSchema = new mongoose.Schema(
  {
    page: { type: Number, required: true, min: 1 },
    text: { type: String, trim: true, maxlength: 1000, default: '' },
    note: { type: String, trim: true, maxlength: 1000, required: true },
    color: { type: String, default: '#FEF08A' },
  },
  { _id: true, timestamps: true }
);

const bookmarkSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    noteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', required: true, index: true },
    folderId: { type: mongoose.Schema.Types.ObjectId, ref: 'NoteFolder', default: null },
    lastPage: { type: Number, default: 1, min: 1 },
    bookmarkedPages: [{ type: Number, min: 1 }],
    annotations: [annotationSchema],
    lastReadAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

bookmarkSchema.index({ userId: 1, noteId: 1 }, { unique: true });

export default mongoose.model('Bookmark', bookmarkSchema);

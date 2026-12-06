import mongoose from 'mongoose';

const universitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    shortName: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('University', universitySchema);

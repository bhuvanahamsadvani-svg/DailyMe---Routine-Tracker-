import mongoose from 'mongoose';

const journalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String,
      required: [true, 'Entry date is required'],
    },
    title: {
      type: String,
      required: [true, 'Reflection title is required'],
      trim: true,
    },
    mood: {
      type: String,
      default: 'Focused',
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Journal content is required'],
      trim: true,
    },
    gratitude: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Journal = mongoose.model('Journal', journalSchema);

export default Journal;

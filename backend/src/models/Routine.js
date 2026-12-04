import mongoose from 'mongoose';

const routineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Routine title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      default: 'Health',
      trim: true,
    },
    targetTime: {
      type: String,
      required: [true, 'Target time is required'],
    },
    frequency: {
      type: String,
      enum: ['DAILY', 'WEEKDAYS'],
      default: 'DAILY',
    },
    weekdays: {
      type: [String],
      default: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    },
    reminderTime: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['PENDING', 'COMPLETED', 'MISSED'],
      default: 'PENDING',
    },
    // Stores completion status per date key, e.g. { "2026-12-01": "COMPLETED" }
    records: {
      type: Map,
      of: String,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const Routine = mongoose.model('Routine', routineSchema);

export default Routine;

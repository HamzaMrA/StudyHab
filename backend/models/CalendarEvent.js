// CalendarEvent.js - Calendar reminder model.
import mongoose from 'mongoose';

const calendarEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    date: {
      type: Date,
      required: [true, 'Date is required']
    },
    type: {
      type: String,
      enum: ['exam', 'assignment', 'custom'],
      default: 'custom'
    },
    color: {
      type: String,
      default: '#f59e0b'
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('CalendarEvent', calendarEventSchema);

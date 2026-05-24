// Note.js - Note model for tag-scoped notes.
import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters']
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true
    },
    fontSize: {
      type: Number,
      min: [12, 'Font size must be at least 12'],
      max: [32, 'Font size must be at most 32'],
      default: 16
    },
    fontColor: {
      type: String,
      default: '#0f172a'
    },
    topicRating: {
      type: Number,
      min: [0, 'Rating must be between 0 and 10'],
      max: [10, 'Rating must be between 0 and 10'],
      default: 0
    },
    tag: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tag'
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('Note', noteSchema);

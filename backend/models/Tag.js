// Tag.js - Course tag model with rating.
import mongoose from 'mongoose';

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tag name is required'],
      trim: true,
      minlength: [2, 'Tag name must be at least 2 characters']
    },
    color: {
      type: String,
      default: '#2563eb'
    },
    rating: {
      type: Number,
      min: [0, 'Rating must be between 0 and 10'],
      max: [10, 'Rating must be between 0 and 10'],
      default: 0
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('Tag', tagSchema);

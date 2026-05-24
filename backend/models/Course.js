// Course.js - Semester course model with assessments.
import mongoose from 'mongoose';

const assessmentSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    type: { type: String, enum: ['midterm', 'final', 'project', 'quiz', 'custom'], default: 'custom' },
    score: { type: Number, min: 0, max: 100, default: 0 },
    weight: { type: Number, min: 0, max: 100, default: 0 }
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true
    },
    semester: {
      type: String,
      trim: true,
      default: 'General'
    },
    expectedGrade: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    assessments: [assessmentSchema],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('Course', courseSchema);

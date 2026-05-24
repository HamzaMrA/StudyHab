// courseController.js - CRUD handlers for courses and grades.
import Course from '../models/Course.js';

const calculateAverage = (assessments = []) => {
  const totalWeight = assessments.reduce((sum, item) => sum + (item.weight || 0), 0);
  if (totalWeight === 0) return 0;
  const totalScore = assessments.reduce(
    (sum, item) => sum + (item.score || 0) * (item.weight || 0),
    0
  );
  return Math.round(totalScore / totalWeight);
};

export const createCourse = async (req, res) => {
  try {
    const { name, expectedGrade, assessments, semester } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Course name is required' });
    }

    const course = await Course.create({
      name,
      semester,
      expectedGrade,
      assessments: assessments || [],
      user: req.user._id
    });

    const courseData = course.toObject();
    courseData.currentAverage = calculateAverage(course.assessments);

    return res.status(201).json(courseData);
  } catch (error) {
    return res.status(500).json({ message: 'Course creation failed' });
  }
};

export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ user: req.user._id }).sort({ createdAt: -1 });
    const withAverage = courses.map((course) => {
      const courseData = course.toObject();
      courseData.currentAverage = calculateAverage(course.assessments);
      return courseData;
    });

    return res.status(200).json(withAverage);
  } catch (error) {
    return res.status(500).json({ message: 'Courses fetch failed' });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findOne({ _id: req.params.id, user: req.user._id });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const courseData = course.toObject();
    courseData.currentAverage = calculateAverage(course.assessments);

    return res.status(200).json(courseData);
  } catch (error) {
    return res.status(500).json({ message: 'Course fetch failed' });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body },
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const courseData = course.toObject();
    courseData.currentAverage = calculateAverage(course.assessments);

    return res.status(200).json(courseData);
  } catch (error) {
    return res.status(500).json({ message: 'Course update failed' });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    return res.status(200).json({ message: 'Course deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Course delete failed' });
  }
};

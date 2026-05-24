// CoursesPage.jsx - Semester courses and grade tracking.
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

const calculateAverage = (assessments = []) => {
  const totalWeight = assessments.reduce((sum, item) => sum + (item.weight || 0), 0);
  if (!totalWeight) return 0;
  const totalScore = assessments.reduce(
    (sum, item) => sum + (item.score || 0) * (item.weight || 0),
    0
  );
  return Math.round(totalScore / totalWeight);
};

const buildEmptyCourse = () => ({
  name: '',
  expectedGrade: '',
  semester: '',
  assessments: []
});

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [courseForm, setCourseForm] = useState(buildEmptyCourse());
  const [assessmentDraft, setAssessmentDraft] = useState({
    label: '',
    type: 'midterm',
    score: '',
    weight: ''
  });
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [activeSemester, setActiveSemester] = useState('all');

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses');
      setCourses(data);
    } catch (error) {
      showToast('error', 'Courses could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const semesterOptions = useMemo(() => {
    const set = new Set();
    courses.forEach((course) => {
      if (course.semester) set.add(course.semester);
      else set.add('General');
    });
    return Array.from(set).sort();
  }, [courses]);

  const visibleCourses = useMemo(() => {
    if (activeSemester === 'all') return courses;
    return courses.filter((course) => (course.semester || 'General') === activeSemester);
  }, [courses, activeSemester]);

  useEffect(() => {
    if (!courseForm.semester && activeSemester !== 'all') {
      setCourseForm((prev) => ({ ...prev, semester: activeSemester }));
    }
  }, [activeSemester, courseForm.semester]);

  const resetForm = () => {
    setCourseForm(buildEmptyCourse());
    setAssessmentDraft({ label: '', type: 'midterm', score: '', weight: '' });
    setEditingCourseId(null);
  };

  const addAssessment = () => {
    if (!assessmentDraft.label.trim()) {
      showToast('error', 'Assessment label is required.');
      return;
    }

    const nextAssessment = {
      label: assessmentDraft.label.trim(),
      type: assessmentDraft.type,
      score: Number(assessmentDraft.score) || 0,
      weight: Number(assessmentDraft.weight) || 0
    };

    setCourseForm((prev) => ({
      ...prev,
      assessments: [...prev.assessments, nextAssessment]
    }));
    setAssessmentDraft({ label: '', type: 'midterm', score: '', weight: '' });
  };

  const updateAssessment = (index, key, value) => {
    setCourseForm((prev) => ({
      ...prev,
      assessments: prev.assessments.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      )
    }));
  };

  const removeAssessment = (index) => {
    setCourseForm((prev) => ({
      ...prev,
      assessments: prev.assessments.filter((_, itemIndex) => itemIndex !== index)
    }));
  };

  const handleSaveCourse = async () => {
    if (!courseForm.name.trim()) {
      showToast('error', 'Course name is required.');
      return;
    }

    const payload = {
      name: courseForm.name.trim(),
      expectedGrade: Number(courseForm.expectedGrade) || 0,
      semester: courseForm.semester?.trim() || 'General',
      assessments: courseForm.assessments.map((item) => ({
        ...item,
        score: Number(item.score) || 0,
        weight: Number(item.weight) || 0
      }))
    };

    try {
      if (editingCourseId) {
        const { data } = await api.put(`/courses/${editingCourseId}`, payload);
        setCourses((prev) => prev.map((course) => (course._id === data._id ? data : course)));
        showToast('success', 'Course updated.');
      } else {
        const { data } = await api.post('/courses', payload);
        setCourses((prev) => [data, ...prev]);
        showToast('success', 'Course added.');
      }
      resetForm();
    } catch (error) {
      showToast('error', 'Course could not be saved.');
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourseId(course._id);
    setCourseForm({
      name: course.name || '',
      expectedGrade: course.expectedGrade || '',
      semester: course.semester || 'General',
      assessments: course.assessments || []
    });
  };

  const handleDeleteCourse = async (courseId) => {
    try {
      await api.delete(`/courses/${courseId}`);
      setCourses((prev) => prev.filter((course) => course._id !== courseId));
      showToast('success', 'Course deleted.');
    } catch (error) {
      showToast('error', 'Course could not be deleted.');
    }
  };

  if (loading) {
    return (
      <section className="page" style={{ paddingTop: 60 }}>
        <LoadingSpinner label="Loading courses" />
      </section>
    );
  }

  return (
    <section className="page courses-page">
      <div className="courses-header">
        <div>
          <p className="tag-chip">Courses</p>
          <h1 className="hero-title">Track your semester averages</h1>
          <p className="hero-subtitle">
            Keep grades, weights, and expectations in one organized table.
          </p>
        </div>
        <div className="courses-filter">
          <label className="form-field">
            Semester
            <select value={activeSemester} onChange={(event) => setActiveSemester(event.target.value)}>
              <option value="all">All semesters</option>
              {semesterOptions.map((semester) => (
                <option key={semester} value={semester}>
                  {semester}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="courses-layout">
        <div className="card course-form-card">
          <h2 className="section-title">{editingCourseId ? 'Edit course' : 'Add a course'}</h2>
          <div className="grid grid-two">
            <label className="form-field">
              Semester
              <input
                list="semester-options"
                type="text"
                value={courseForm.semester}
                onChange={(event) => setCourseForm({ ...courseForm, semester: event.target.value })}
                placeholder="2025-Fall"
              />
              <datalist id="semester-options">
                {semesterOptions.map((semester) => (
                  <option key={semester} value={semester} />
                ))}
              </datalist>
            </label>
            <label className="form-field">
              Course name
              <input
                type="text"
                value={courseForm.name}
                onChange={(event) => setCourseForm({ ...courseForm, name: event.target.value })}
              />
            </label>
            <label className="form-field">
              Expected grade (0-100)
              <input
                type="number"
                min="0"
                max="100"
                value={courseForm.expectedGrade}
                onChange={(event) =>
                  setCourseForm({ ...courseForm, expectedGrade: event.target.value })
                }
              />
            </label>
          </div>

          <div className="assessment-panel">
            <h3 className="section-title">Assessments</h3>
            <div className="grid grid-three">
              <label className="form-field">
                Label
                <input
                  type="text"
                  value={assessmentDraft.label}
                  onChange={(event) =>
                    setAssessmentDraft({ ...assessmentDraft, label: event.target.value })
                  }
                />
              </label>
              <label className="form-field">
                Type
                <select
                  value={assessmentDraft.type}
                  onChange={(event) =>
                    setAssessmentDraft({ ...assessmentDraft, type: event.target.value })
                  }
                >
                  <option value="midterm">Midterm</option>
                  <option value="final">Final</option>
                  <option value="project">Project</option>
                  <option value="quiz">Quiz</option>
                  <option value="custom">Custom</option>
                </select>
              </label>
              <label className="form-field">
                Score
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={assessmentDraft.score}
                  onChange={(event) =>
                    setAssessmentDraft({ ...assessmentDraft, score: event.target.value })
                  }
                />
              </label>
              <label className="form-field">
                Weight (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={assessmentDraft.weight}
                  onChange={(event) =>
                    setAssessmentDraft({ ...assessmentDraft, weight: event.target.value })
                  }
                />
              </label>
            </div>
            <div className="form-actions">
              <button className="secondary-button" type="button" onClick={addAssessment}>
                Add assessment
              </button>
            </div>

            {courseForm.assessments.length ? (
              <div className="assessment-list">
                {courseForm.assessments.map((item, index) => (
                  <div key={`${item.label}-${index}`} className="assessment-item">
                    <input
                      type="text"
                      value={item.label}
                      onChange={(event) => updateAssessment(index, 'label', event.target.value)}
                    />
                    <select
                      value={item.type}
                      onChange={(event) => updateAssessment(index, 'type', event.target.value)}
                    >
                      <option value="midterm">Midterm</option>
                      <option value="final">Final</option>
                      <option value="project">Project</option>
                      <option value="quiz">Quiz</option>
                      <option value="custom">Custom</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.score}
                      onChange={(event) => updateAssessment(index, 'score', event.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.weight}
                      onChange={(event) => updateAssessment(index, 'weight', event.target.value)}
                    />
                    <button className="ghost-button" type="button" onClick={() => removeAssessment(index)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No assessments yet.</p>
            )}
          </div>

          <div className="form-actions">
            <button className="primary-button" type="button" onClick={handleSaveCourse}>
              {editingCourseId ? 'Save changes' : 'Save course'}
            </button>
            {editingCourseId ? (
              <button className="secondary-button" type="button" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>
        </div>

        <div className="card course-table-card">
          <h2 className="section-title">Courses table</h2>
          {visibleCourses.length ? (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Semester</th>
                    <th>Expected</th>
                    <th>Current</th>
                    <th>Assessments</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleCourses.map((course) => (
                    <tr key={course._id}>
                      <td>{course.name}</td>
                      <td>{course.semester || 'General'}</td>
                      <td>{course.expectedGrade}</td>
                      <td>{course.currentAverage ?? calculateAverage(course.assessments)}</td>
                      <td>
                        <div className="assessment-tags">
                          {course.assessments?.length
                            ? course.assessments.map((item, index) => (
                                <span key={`${course._id}-${index}`} className="tag-chip">
                                  {item.label} {item.score} ({item.weight}%)
                                </span>
                              ))
                            : 'No assessments'}
                        </div>
                      </td>
                      <td>
                        <div className="form-actions">
                          <button
                            className="secondary-button"
                            type="button"
                            onClick={() => handleEditCourse(course)}
                          >
                            Edit
                          </button>
                          <button
                            className="ghost-button"
                            type="button"
                            onClick={() => handleDeleteCourse(course._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No courses in this semester.</p>
          )}
        </div>
      </div>

      {toast ? <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}
    </section>
  );
};

export default CoursesPage;

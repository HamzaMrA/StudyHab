// DashboardPage.jsx - StudyZone landing for authenticated users.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import Modal from '../components/Modal';
import RatingStars from '../components/RatingStars';

const DashboardPage = () => {
  const [tags, setTags] = useState([]);
  const [notes, setNotes] = useState([]);
  const [events, setEvents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagId, setSelectedTagId] = useState('all');
  const [tagForm, setTagForm] = useState({ name: '', color: '#2563eb', rating: 0 });

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tagsResponse, notesResponse, eventsResponse, coursesResponse] = await Promise.all([
        api.get('/tags'),
        api.get('/notes'),
        api.get('/events'),
        api.get('/courses')
      ]);
      setTags(tagsResponse.data);
      setNotes(notesResponse.data);
      setEvents(eventsResponse.data);
      setCourses(coursesResponse.data);
    } catch (error) {
      showToast('error', 'Unable to load StudyZone data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredNotes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesTag =
        selectedTagId === 'all'
          ? true
          : selectedTagId === 'untagged'
          ? !note.tag
          : note.tag?._id === selectedTagId;

      const matchesQuery = normalizedQuery
        ? note.title.toLowerCase().includes(normalizedQuery)
        : true;

      return matchesTag && matchesQuery;
    });
  }, [notes, searchQuery, selectedTagId]);

  const groupedNotes = useMemo(() => {
    const groups = {};
    filteredNotes.forEach((note) => {
      const tagId = note.tag?._id || 'untagged';
      if (!groups[tagId]) {
        groups[tagId] = {
          tag: note.tag || { name: 'Untagged', color: '#1e293b', _id: 'untagged' },
          notes: []
        };
      }
      groups[tagId].notes.push(note);
    });

    const ordered = [];
    tags.forEach((tag) => {
      if (groups[tag._id]) ordered.push(groups[tag._id]);
    });

    if (groups.untagged) ordered.push(groups.untagged);

    return ordered;
  }, [filteredNotes, tags]);

  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return [...events]
      .filter((event) => new Date(event.date) >= now)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 3);
  }, [events]);

  const handleCreateTag = async () => {
    if (!tagForm.name.trim()) {
      showToast('error', 'Tag name is required.');
      return;
    }

    try {
      const payload = { ...tagForm, rating: Number(tagForm.rating) || 0 };
      const { data } = await api.post('/tags', payload);
      setTags((prev) => [data, ...prev].sort((a, b) => b.rating - a.rating));
      setTagForm({ name: '', color: '#2563eb', rating: 0 });
      setIsTagModalOpen(false);
      showToast('success', 'Tag created.');
    } catch (error) {
      showToast('error', error.response?.data?.message || 'Tag creation failed.');
    }
  };

  const handleDeleteTag = async (id) => {
    try {
      await api.delete(`/tags/${id}`);
      setTags((prev) => prev.filter((tag) => tag._id !== id));
      showToast('success', 'Tag deleted.');
    } catch (error) {
      showToast('error', 'Tag delete failed.');
    }
  };

  const requestDeleteNote = (note) => {
    setNoteToDelete(note);
  };

  const confirmDeleteNote = async () => {
    if (!noteToDelete) return;

    try {
      await api.delete(`/notes/${noteToDelete._id}`);
      setNotes((prev) => prev.filter((note) => note._id !== noteToDelete._id));
      showToast('success', 'Note deleted.');
    } catch (error) {
      showToast('error', 'Note delete failed.');
    } finally {
      setNoteToDelete(null);
    }
  };

  if (loading) {
    return (
      <section className="page" style={{ paddingTop: 60 }}>
        <LoadingSpinner label="Loading StudyZone" />
      </section>
    );
  }

  return (
    <section className="page studyzone-page">
      <div className="card studyzone-hero fade-in-up">
        <p className="tag-chip">StudyZone</p>
        <h1 className="hero-title">Create new note</h1>
        <p className="hero-subtitle">
          A clean start for your next study session. Pick a tag and jump into writing.
        </p>
        <Link className="primary-button big-button" to="/notes/new">
          <span className="big-plus">+</span>
          Create new note
        </Link>
      </div>

      <div className="studyzone-grid">
        <div className="studyzone-main">
          <div className="card">
            <div className="section-header">
              <div>
                <h2 className="section-title">See my notes</h2>
                <p className="section-subtitle">
                  Titles only, grouped by tag. Click to open the full note.
                </p>
              </div>
              <div className="note-filters">
                <select
                  value={selectedTagId}
                  onChange={(event) => setSelectedTagId(event.target.value)}
                >
                  <option value="all">All tags</option>
                  {tags.map((tag) => (
                    <option key={tag._id} value={tag._id}>
                      {tag.name}
                    </option>
                  ))}
                  <option value="untagged">Untagged</option>
                </select>
                <input
                  type="text"
                  placeholder="Search note titles"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
            </div>

            <div className="note-groups">
              {groupedNotes.length ? (
                groupedNotes.map((group) => (
                  <div key={group.tag._id} className="note-group">
                    <div className="note-group-header">
                      <span className="tag-chip" style={{ background: group.tag.color }}>
                        {group.tag.name}
                      </span>
                      <span className="note-count">{group.notes.length} notes</span>
                    </div>
                    <ul className="note-title-list">
                      {group.notes.map((note) => (
                        <li key={note._id} className="note-title-row">
                          <Link className="note-title-link" to={`/notes/${note._id}`}>
                            {note.title}
                          </Link>
                          <div className="note-row-actions">
                            <Link className="secondary-button" to={`/notes/${note._id}`}>
                              View
                            </Link>
                            <button
                              className="ghost-button"
                              type="button"
                              onClick={() => requestDeleteNote(note)}
                            >
                              Delete
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <p>No notes found yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="studyzone-sidebar">
          <div className="card">
            <div className="form-actions" style={{ justifyContent: 'space-between' }}>
              <h3 className="section-title">Course tags</h3>
              <button className="secondary-button" type="button" onClick={() => setIsTagModalOpen(true)}>
                New tag
              </button>
            </div>
            {tags.length ? (
              <div className="tag-stack">
                {tags.map((tag) => (
                  <div key={tag._id} className="tag-row">
                    <Link to={`/tags/${tag._id}`} className="tag-chip" style={{ background: tag.color }}>
                      {tag.name}
                    </Link>
                    <RatingStars value={tag.rating} />
                    <button className="ghost-button" type="button" onClick={() => handleDeleteTag(tag._id)}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p>No tags yet.</p>
            )}
          </div>

          <div className="card">
            <h3 className="section-title">Quick access</h3>
            <div className="quick-links">
              <Link className="quick-link" to="/calendar">
                <span>Calendar</span>
                <strong>{events.length} reminders</strong>
              </Link>
              <Link className="quick-link" to="/courses">
                <span>Courses</span>
                <strong>{courses.length} courses</strong>
              </Link>
            </div>
            <div className="upcoming-list">
              <h4 className="section-subtitle">Upcoming</h4>
              {upcomingEvents.length ? (
                upcomingEvents.map((event) => (
                  <div key={event._id} className="upcoming-item">
                    <span className="calendar-dot" style={{ background: event.color }} />
                    <div>
                      <p className="upcoming-title">{event.title}</p>
                      <p className="upcoming-meta">
                        {new Date(event.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No upcoming reminders.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isTagModalOpen}
        title="Create a new tag"
        onClose={() => setIsTagModalOpen(false)}
      >
        <div className="form-field">
          <label>
            Tag name
            <input
              type="text"
              value={tagForm.name}
              onChange={(event) => setTagForm({ ...tagForm, name: event.target.value })}
            />
          </label>
        </div>
        <div className="form-field">
          <label>
            Color
            <input
              type="color"
              value={tagForm.color}
              onChange={(event) => setTagForm({ ...tagForm, color: event.target.value })}
            />
          </label>
        </div>
        <div className="form-field">
          <label>
            Difficulty rating (0-10)
            <input
              type="number"
              min="0"
              max="10"
              value={tagForm.rating}
              onChange={(event) => setTagForm({ ...tagForm, rating: event.target.value })}
            />
          </label>
        </div>
        <div className="form-actions">
          <button className="primary-button" type="button" onClick={handleCreateTag}>
            Save tag
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(noteToDelete)}
        title="Delete note"
        onClose={() => setNoteToDelete(null)}
      >
        <p>Are you sure you want to delete "{noteToDelete?.title}"?</p>
        <div className="form-actions">
          <button className="primary-button" type="button" onClick={confirmDeleteNote}>
            Yes, delete
          </button>
          <button className="secondary-button" type="button" onClick={() => setNoteToDelete(null)}>
            Cancel
          </button>
        </div>
      </Modal>

      {toast ? <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}
    </section>
  );
};

export default DashboardPage;

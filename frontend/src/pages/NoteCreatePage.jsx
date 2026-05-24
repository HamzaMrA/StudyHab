// NoteCreatePage.jsx - Full-screen note editor flow.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import RichTextEditor from '../components/RichTextEditor';
import { sanitizeHtml, stripHtml } from '../utils/html';

const IconButton = ({ label, onClick, children }) => (
  <button
    type="button"
    className="icon-button"
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    aria-label={label}
  >
    {children}
  </button>
);

const NoteCreatePage = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [noteForm, setNoteForm] = useState({
    title: '',
    content: '',
    fontSize: 20,
    fontColor: '#d4d4d4',
    topicRating: 0
  });
  const [tagInput, setTagInput] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const editorRef = useRef(null);
  const settingsRef = useRef(null);
  const gearRef = useRef(null);
  const navigate = useNavigate();

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  useEffect(() => {
    document.body.classList.add('note-create-mode');
    return () => document.body.classList.remove('note-create-mode');
  }, []);

  useEffect(() => {
    const fetchTags = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/tags');
        setTags(data);
      } catch (error) {
        showToast('error', 'Tags could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    fetchTags();
  }, []);

  useEffect(() => {
    if (!isSettingsOpen) return;

    const handleClickOutside = (event) => {
      if (settingsRef.current?.contains(event.target)) return;
      if (gearRef.current?.contains(event.target)) return;
      setIsSettingsOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsSettingsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSettingsOpen]);

  const matchedTag = useMemo(() => {
    const value = tagInput.trim().toLowerCase();
    if (!value) return null;
    return tags.find((tag) => tag.name.toLowerCase() === value) || null;
  }, [tagInput, tags]);

  const syncContent = () => {
    if (!editorRef.current) return;
    const nextContent = editorRef.current.innerHTML;
    setNoteForm((prev) => ({ ...prev, content: nextContent }));
  };

  const runCommand = (command) => {
    document.execCommand(command, false, null);
    editorRef.current?.focus();
    syncContent();
  };

  const resolveTagId = async () => {
    const value = tagInput.trim();
    if (!value) return '';

    const existing = tags.find((tag) => tag.name.toLowerCase() === value.toLowerCase());
    if (existing) return existing._id;

    if (value.length < 2) {
      showToast('error', 'Tag name must be at least 2 characters.');
      return null;
    }

    try {
      const { data } = await api.post('/tags', {
        name: value,
        color: '#2563eb',
        rating: 0
      });
      setTags((prev) => [data, ...prev]);
      return data._id;
    } catch (error) {
      showToast('error', error.response?.data?.message || 'Tag creation failed.');
      return null;
    }
  };

  const handleCreateNote = async () => {
    const safeContent = sanitizeHtml(noteForm.content);
    const plainText = stripHtml(safeContent);

    if (!noteForm.title.trim() || !plainText) {
      showToast('error', 'Note title and content are required.');
      return;
    }

    const tagId = await resolveTagId();
    if (tagId === null) return;

    try {
      const payload = {
        title: noteForm.title.trim(),
        content: safeContent,
        tag: tagId || undefined,
        fontSize: Number(noteForm.fontSize) || 20,
        fontColor: noteForm.fontColor,
        topicRating: Number(noteForm.topicRating) || 0
      };

      const { data } = await api.post('/notes', payload);
      showToast('success', 'Note saved.');
      navigate(`/notes/${data._id}`);
    } catch (error) {
      showToast('error', error.response?.data?.message || 'Note creation failed.');
    }
  };

  if (loading) {
    return (
      <section className="page" style={{ paddingTop: 60 }}>
        <LoadingSpinner label="Loading note editor" />
      </section>
    );
  }

  return (
    <section className="page note-create-page">
      <header className="note-create-header">
        <Link className="note-back-link" to="/studyzone">
          Back to StudyZone
        </Link>
        <div className="note-create-actions">
          <button
            type="button"
            className="gear-button"
            ref={gearRef}
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            aria-label="Open editor settings"
            aria-expanded={isSettingsOpen}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M12 3v2.5M12 18.5V21M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M3 12h2.5M18.5 12H21M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <button className="primary-button" type="button" onClick={handleCreateNote}>
            Save note
          </button>
        </div>

        {isSettingsOpen ? (
          <div className="note-settings-popover" ref={settingsRef} role="dialog">
            <div className="note-settings-row">
              <IconButton label="Bold" onClick={() => runCommand('bold')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M7 5h6a3 3 0 0 1 0 6H7V5Zm0 6h7a3 3 0 0 1 0 6H7v-6Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              </IconButton>
              <IconButton label="Italic" onClick={() => runCommand('italic')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M14 4h-4M10 20h4M10 20l4-16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </IconButton>
              <IconButton label="Underline" onClick={() => runCommand('underline')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M6 4v6a6 6 0 0 0 12 0V4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4 20h16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </IconButton>
              <IconButton label="Bullet list" onClick={() => runCommand('insertUnorderedList')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="6" cy="7" r="1.4" fill="currentColor" />
                  <circle cx="6" cy="12" r="1.4" fill="currentColor" />
                  <circle cx="6" cy="17" r="1.4" fill="currentColor" />
                  <path
                    d="M10 7h9M10 12h9M10 17h9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </IconButton>
              <IconButton label="Numbered list" onClick={() => runCommand('insertOrderedList')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <text x="4" y="9" fontSize="6" fill="currentColor">1</text>
                  <text x="4" y="14" fontSize="6" fill="currentColor">2</text>
                  <text x="4" y="19" fontSize="6" fill="currentColor">3</text>
                  <path
                    d="M10 7h9M10 12h9M10 17h9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </IconButton>
            </div>
            <div className="note-settings-row note-settings-fields">
              <label className="note-settings-field">
                Size
                <input
                  type="number"
                  min="14"
                  max="32"
                  value={noteForm.fontSize}
                  onChange={(event) =>
                    setNoteForm((prev) => ({ ...prev, fontSize: event.target.value }))
                  }
                />
              </label>
              <label className="note-settings-field">
                Color
                <input
                  type="color"
                  value={noteForm.fontColor}
                  onChange={(event) =>
                    setNoteForm((prev) => ({ ...prev, fontColor: event.target.value }))
                  }
                />
              </label>
              <label className="note-settings-field">
                Rating
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={noteForm.topicRating}
                  onChange={(event) =>
                    setNoteForm((prev) => ({ ...prev, topicRating: event.target.value }))
                  }
                />
              </label>
            </div>
          </div>
        ) : null}
      </header>

      <div className="note-title-block">
        <label className="sr-only" htmlFor="note-title">
          Title
        </label>
        <input
          id="note-title"
          className="note-title-input"
          type="text"
          value={noteForm.title}
          onChange={(event) => setNoteForm((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="Untitled note"
          spellCheck="false"
          autoComplete="off"
        />
      </div>

      <div className="note-tag-row">
        <div className="note-tag-pill">
          <span className="note-tag-label">Tag</span>
          <input
            className="note-tag-input"
            list="tag-options"
            type="text"
            value={tagInput}
            onChange={(event) => setTagInput(event.target.value)}
            placeholder="Select or type a tag"
            autoComplete="off"
          />
          {tagInput ? (
            <button
              type="button"
              className="note-tag-clear"
              onClick={() => setTagInput('')}
              aria-label="Clear tag"
            >
              <span aria-hidden="true">x</span>
            </button>
          ) : null}
          <datalist id="tag-options">
            {tags.map((tag) => (
              <option key={tag._id} value={tag.name} />
            ))}
          </datalist>
        </div>
        {tagInput ? (
          <span className={`note-tag-status ${matchedTag ? 'is-existing' : 'is-new'}`}>
            {matchedTag ? 'Existing tag' : 'New tag'}
          </span>
        ) : null}
      </div>

      <div className="note-editor-shell">
        <RichTextEditor
          ref={editorRef}
          value={noteForm.content}
          onChange={(value) => setNoteForm((prev) => ({ ...prev, content: value }))}
          placeholder="Start writing..."
          showToolbar={false}
          editorClassName="editor-area-plain"
          editorStyle={{ fontSize: `${noteForm.fontSize}px`, color: noteForm.fontColor }}
        />
      </div>

      {toast ? <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}
    </section>
  );
};

export default NoteCreatePage;

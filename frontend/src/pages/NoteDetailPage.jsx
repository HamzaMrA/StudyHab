// NoteDetailPage.jsx - Single note view with PDF export.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import RatingStars from '../components/RatingStars';
import exportNotesToPdf from '../services/pdfExport';
import NoteEditorToolbar from '../components/NoteEditorToolbar';
import RichTextEditor from '../components/RichTextEditor';
import { sanitizeHtml, stripHtml } from '../utils/html';

const sanitizeFileName = (value) => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const buildPdfElement = (note) => {
  const wrapper = document.createElement('div');
  wrapper.style.width = '210mm';
  wrapper.style.background = '#ffffff';
  wrapper.style.color = '#0f172a';
  wrapper.style.padding = '24px';
  wrapper.style.fontFamily = "'Space Grotesk', system-ui, -apple-system, sans-serif";

  const title = document.createElement('h1');
  title.textContent = note.title;

  const meta = document.createElement('p');
  meta.textContent = `Export date: ${new Date().toLocaleDateString()}`;

  const tagLine = document.createElement('p');
  if (note.tag?.name) {
    tagLine.textContent = `Tag: ${note.tag.name}`;
  }

  const content = document.createElement('div');
  content.innerHTML = sanitizeHtml(note.content || '');
  if (note.fontSize) {
    content.style.fontSize = `${note.fontSize}px`;
  }
  if (note.fontColor) {
    content.style.color = note.fontColor;
  }

  wrapper.appendChild(title);
  wrapper.appendChild(meta);
  if (note.tag?.name) {
    wrapper.appendChild(tagLine);
  }
  wrapper.appendChild(content);

  return wrapper;
};

const NoteDetailPage = () => {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    content: '',
    fontSize: 16,
    fontColor: '#e2e8f0',
    topicRating: 0
  });

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  useEffect(() => {
    const fetchNote = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/notes/${id}`);
        setNote(data);
      } catch (error) {
        showToast('error', 'Not detaylari getirilemedi.');
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [id]);

  useEffect(() => {
    if (note) {
      setEditForm({
        title: note.title || '',
        content: note.content || '',
        fontSize: note.fontSize || 16,
        fontColor: note.fontColor || '#e2e8f0',
        topicRating: note.topicRating || 0
      });
    }
  }, [note]);

  const handleExportNote = async () => {
    if (!note) return;

    const element = buildPdfElement(note);
    element.style.position = 'fixed';
    element.style.left = '-10000px';
    element.style.top = '0';
    document.body.appendChild(element);

    const safeTitle = sanitizeFileName(note.title || 'note');
    const filename = `studyhub-${safeTitle || 'note'}.pdf`;

    try {
      await exportNotesToPdf(element, filename);
      showToast('success', 'PDF hazirlandi.');
    } catch (error) {
      showToast('error', 'PDF olusturulamadi.');
    } finally {
      element.remove();
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (note) {
      setEditForm({
        title: note.title || '',
        content: note.content || '',
        fontSize: note.fontSize || 16,
        fontColor: note.fontColor || '#e2e8f0',
        topicRating: note.topicRating || 0
      });
    }
    setIsEditing(false);
  };

  const handleUpdateNote = async () => {
    const safeContent = sanitizeHtml(editForm.content);
    const plainText = stripHtml(safeContent);

    if (!editForm.title.trim() || !plainText) {
      showToast('error', 'Title and content are required.');
      return;
    }

    try {
      const payload = {
        title: editForm.title.trim(),
        content: safeContent,
        fontSize: Number(editForm.fontSize) || 16,
        fontColor: editForm.fontColor,
        topicRating: Number(editForm.topicRating) || 0
      };
      const { data } = await api.put(`/notes/${note._id}`, payload);
      setNote(data);
      setIsEditing(false);
      showToast('success', 'Note updated.');
    } catch (error) {
      showToast('error', 'Note update failed.');
    }
  };

  if (loading) {
    return (
      <section className="page" style={{ paddingTop: 60 }}>
        <LoadingSpinner label="Loading note" />
      </section>
    );
  }

  if (!note) {
    return (
      <section className="page">
        <div className="card">
          <p>Note not found.</p>
          <Link className="secondary-button" to="/studyzone">
            Back to StudyZone
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page grid">
      <div className="card">
        <div className="form-actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div>
            <h2 className="section-title">{note.title}</h2>
            <div className="form-actions">
              {note.tag ? (
                <Link
                  className="tag-chip"
                  style={{ background: note.tag.color }}
                  to={`/tags/${note.tag._id}`}
                >
                  {note.tag.name}
                </Link>
              ) : null}
              <RatingStars value={note.topicRating} />
            </div>
          </div>
          <div className="form-actions">
            {note.tag ? (
              <Link className="secondary-button" to={`/tags/${note.tag._id}`}>
                Back to tag
              </Link>
            ) : null}
            <Link className="secondary-button" to="/studyzone">
              StudyZone
            </Link>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Note content</h3>
        {isEditing ? (
          <div className="grid">
            <label className="form-field">
              Title
              <input
                type="text"
                value={editForm.title}
                onChange={(event) => setEditForm({ ...editForm, title: event.target.value })}
              />
            </label>
            <label className="form-field">
              Content
              <RichTextEditor
                value={editForm.content}
                onChange={(value) => setEditForm({ ...editForm, content: value })}
                placeholder="Write your note..."
              />
            </label>
            <NoteEditorToolbar
              fontSize={editForm.fontSize}
              fontColor={editForm.fontColor}
              onChange={(key, value) => setEditForm({ ...editForm, [key]: value })}
            />
            <label className="form-field">
              Topic rating (0-10)
              <input
                type="number"
                min="0"
                max="10"
                value={editForm.topicRating}
                onChange={(event) =>
                  setEditForm({ ...editForm, topicRating: event.target.value })
                }
              />
            </label>
            <div className="form-actions">
              <button className="primary-button" type="button" onClick={handleUpdateNote}>
                Save changes
              </button>
              <button className="secondary-button" type="button" onClick={handleCancelEdit}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className="note-content"
              style={{ color: note.fontColor, fontSize: `${note.fontSize}px` }}
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(note.content || '') }}
            />
            <div className="form-actions">
              <button className="primary-button" type="button" onClick={handleExportNote}>
                Export PDF
              </button>
              <button className="secondary-button" type="button" onClick={handleStartEdit}>
                Edit note
              </button>
            </div>
          </>
        )}
      </div>

      {toast ? (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
    </section>
  );
};

export default NoteDetailPage;

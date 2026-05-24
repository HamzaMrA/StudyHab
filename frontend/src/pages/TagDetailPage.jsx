// TagDetailPage.jsx - Tag details with note list and per-note PDF export.
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import Modal from '../components/Modal';
import NoteCard from '../components/NoteCard';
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

const buildPdfElement = (note, tag) => {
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
  if (tag?.name) {
    tagLine.textContent = `Tag: ${tag.name}`;
  }

  const ratingLine = document.createElement('p');
  if (typeof tag?.rating === 'number') {
    ratingLine.textContent = `Tag rating: ${tag.rating}/10`;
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
  if (tag?.name) {
    wrapper.appendChild(tagLine);
  }
  if (typeof tag?.rating === 'number') {
    wrapper.appendChild(ratingLine);
  }
  wrapper.appendChild(content);

  return wrapper;
};

const TagDetailPage = () => {
  const { id } = useParams();
  const [tag, setTag] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [noteForm, setNoteForm] = useState({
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
    const fetchTagData = async () => {
      setLoading(true);
      try {
        const [tagResponse, notesResponse] = await Promise.all([
          api.get(`/tags/${id}`),
          api.get('/notes', { params: { tag: id } })
        ]);
        setTag(tagResponse.data);
        setNotes(notesResponse.data);
      } catch (error) {
        showToast('error', 'Tag detaylari getirilemedi.');
      } finally {
        setLoading(false);
      }
    };

    fetchTagData();
  }, [id]);

  const filteredNotes = useMemo(() => {
    if (!searchQuery) return notes;
    const normalized = searchQuery.toLowerCase();
    return notes.filter((note) => {
      const titleMatch = note.title.toLowerCase().includes(normalized);
      const contentMatch = note.content.toLowerCase().includes(normalized);
      return titleMatch || contentMatch;
    });
  }, [notes, searchQuery]);

  const handleExportNote = async (note) => {
    if (!note) return;

    const element = buildPdfElement(note, tag);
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

  const handleCreateNote = async () => {
    const safeContent = sanitizeHtml(noteForm.content);
    const plainText = stripHtml(safeContent);

    if (!noteForm.title.trim() || !plainText) {
      showToast('error', 'Note title and content are required.');
      return;
    }

    try {
      const payload = {
        title: noteForm.title.trim(),
        content: safeContent,
        fontSize: Number(noteForm.fontSize) || 16,
        fontColor: noteForm.fontColor,
        topicRating: Number(noteForm.topicRating) || 0,
        tag: id
      };
      const { data } = await api.post('/notes', payload);
      setNotes((prev) => [data, ...prev]);
      setNoteForm({
        title: '',
        content: '',
        fontSize: 16,
        fontColor: '#e2e8f0',
        topicRating: 0
      });
      showToast('success', 'Note saved.');
    } catch (error) {
      showToast('error', 'Note creation failed.');
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await api.delete(`/notes/${noteId}`);
      setNotes((prev) => prev.filter((note) => note._id !== noteId));
      showToast('success', 'Note deleted.');
    } catch (error) {
      showToast('error', 'Note delete failed.');
    }
  };

  const requestDeleteNote = (note) => {
    setNoteToDelete(note);
  };

  const confirmDeleteNote = async () => {
    if (!noteToDelete) return;
    await handleDeleteNote(noteToDelete._id);
    setNoteToDelete(null);
  };

  if (loading) {
    return (
      <section className="page" style={{ paddingTop: 60 }}>
        <LoadingSpinner label="Loading tag" />
      </section>
    );
  }

  return (
    <section className="page grid">
      <div className="card">
        <div className="form-actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div>
            <h2 className="section-title">{tag?.name || 'Tag'}</h2>
            {tag ? <RatingStars value={tag.rating} /> : null}
          </div>
          <Link className="primary-button" to="/studyzone">
            Back to StudyZone
          </Link>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Add a note to this tag</h2>
        <label className="form-field">
          Title
          <input
            type="text"
            value={noteForm.title}
            onChange={(event) => setNoteForm({ ...noteForm, title: event.target.value })}
          />
        </label>
        <label className="form-field">
          Content
          <RichTextEditor
            value={noteForm.content}
            onChange={(value) => setNoteForm({ ...noteForm, content: value })}
            placeholder="Write your note..."
          />
        </label>
        <NoteEditorToolbar
          fontSize={noteForm.fontSize}
          fontColor={noteForm.fontColor}
          onChange={(key, value) => setNoteForm({ ...noteForm, [key]: value })}
        />
        <label className="form-field">
          Topic rating (0-10)
          <input
            type="number"
            min="0"
            max="10"
            value={noteForm.topicRating}
            onChange={(event) => setNoteForm({ ...noteForm, topicRating: event.target.value })}
          />
        </label>
        <div className="form-actions">
          <button className="primary-button" type="button" onClick={handleCreateNote}>
            Save note
          </button>
        </div>
      </div>

      <div className="card">
        <div className="form-actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <h2 className="section-title">Notes in this tag</h2>
          <input
            type="text"
            placeholder="Search notes"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
        <div className="grid grid-two">
          {filteredNotes.length ? (
            filteredNotes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onDelete={requestDeleteNote}
                onExport={handleExportNote}
              />
            ))
          ) : (
            <p>No notes found in this tag.</p>
          )}
        </div>
      </div>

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

      {toast ? (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      ) : null}
    </section>
  );
};

export default TagDetailPage;

// NoteCard.jsx - Note preview card.
import { Link } from 'react-router-dom';
import RatingStars from './RatingStars';

const NoteCard = ({ note, onDelete, onExport }) => {
  return (
    <article className="note-card note-card-compact">
      <div className="note-card-header">
        <h4 className="note-title">{note.title}</h4>
        <div className="form-actions">
          <Link className="secondary-button" to={`/notes/${note._id}`}>
            View
          </Link>
          {onExport ? (
            <button type="button" className="primary-button" onClick={() => onExport(note)}>
              Export PDF
            </button>
          ) : null}
          <button type="button" className="ghost-button" onClick={() => onDelete(note)}>
            Delete
          </button>
        </div>
      </div>
      <div className="form-actions">
        {note.tag ? (
          <span className="tag-chip" style={{ background: note.tag.color }}>
            {note.tag.name}
          </span>
        ) : (
          <span className="tag-chip">Untagged</span>
        )}
        <RatingStars value={note.topicRating} />
      </div>
    </article>
  );
};

export default NoteCard;

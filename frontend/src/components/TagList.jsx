// TagList.jsx - Tag list with ratings.
import { Link } from 'react-router-dom';
import RatingStars from './RatingStars';

const TagList = ({ tags, onDelete }) => {
  if (!tags.length) {
    return <p>No tags yet. Add your first tag.</p>;
  }

  return (
    <div className="grid">
      {tags.map((tag) => (
        <div key={tag._id} className="card">
          <div className="form-actions" style={{ justifyContent: 'space-between' }}>
            <Link to={`/tags/${tag._id}`} className="tag-chip" style={{ background: tag.color }}>
              {tag.name}
            </Link>
            <button type="button" onClick={() => onDelete(tag._id)}>
              Delete
            </button>
          </div>
          <RatingStars value={tag.rating} />
        </div>
      ))}
    </div>
  );
};

export default TagList;

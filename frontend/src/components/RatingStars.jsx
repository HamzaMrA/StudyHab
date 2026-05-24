// RatingStars.jsx - 0-10 rating bar.
const RatingStars = ({ value = 0 }) => {
  const items = Array.from({ length: 10 }, (_, index) => index + 1);

  return (
    <div className="rating-bar" aria-label={`Rating ${value} out of 10`}>
      {items.map((item) => (
        <span key={item} className={item <= value ? 'active' : ''} />
      ))}
    </div>
  );
};

export default RatingStars;

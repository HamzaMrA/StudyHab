// CalendarMini.jsx - Event list preview.
const CalendarMini = ({ events }) => {
  if (!events.length) {
    return <p>No reminders yet.</p>;
  }

  return (
    <div className="grid">
      {events.map((event) => (
        <div key={event._id} className="card">
          <div className="form-actions" style={{ justifyContent: 'space-between' }}>
            <strong>{event.title}</strong>
            <span className="tag-chip" style={{ background: event.color }}>
              {event.type}
            </span>
          </div>
          <p>{new Date(event.date).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  );
};

export default CalendarMini;

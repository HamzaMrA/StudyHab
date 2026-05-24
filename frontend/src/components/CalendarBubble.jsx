// CalendarBubble.jsx - Floating shortcut to the calendar page.
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CalendarBubble = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Link to="/calendar" className="calendar-bubble" aria-label="Open calendar">
      <svg
        className="calendar-bubble-icon"
        viewBox="0 0 24 24"
        role="img"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v12A2.5 2.5 0 0 1 19.5 21h-15A2.5 2.5 0 0 1 2 18.5v-12A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1Zm12.5 7H4.5v9.5c0 .55.45 1 1 1h14c.55 0 1-.45 1-1V9ZM6 6H4.5c-.55 0-1 .45-1 1V7h17v-.5c0-.55-.45-1-1-1H18v1a1 1 0 1 1-2 0V6H8v1a1 1 0 1 1-2 0V6Z"
        />
      </svg>
    </Link>
  );
};

export default CalendarBubble;

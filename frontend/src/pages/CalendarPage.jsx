// CalendarPage.jsx - Monthly calendar with reminders and CRUD.
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

const eventColors = {
  exam: '#ef4444',
  assignment: '#f97316',
  custom: '#0ea5e9'
};

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const pad = (value) => String(value).padStart(2, '0');
const formatDateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const isSameDay = (first, second) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

const CalendarPage = () => {
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(() => today);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    date: formatDateKey(today),
    type: 'exam'
  });

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events');
      setEvents(data);
    } catch (error) {
      showToast('error', 'Events could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (!editingEventId) {
      setEventForm((prev) => ({ ...prev, date: formatDateKey(selectedDate) }));
    }
  }, [selectedDate, editingEventId]);

  const eventsByDay = useMemo(() => {
    const map = {};
    events.forEach((event) => {
      const key = formatDateKey(new Date(event.date));
      if (!map[key]) map[key] = [];
      map[key].push(event);
    });
    return map;
  }, [events]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const totalCells = 42;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - startOffset + 1;
      const date = new Date(year, month, dayNumber);
      return {
        date,
        inMonth: date.getMonth() === month
      };
    });
  }, [currentMonth]);

  const selectedKey = formatDateKey(selectedDate);
  const selectedEvents = useMemo(
    () => eventsByDay[selectedKey] || [],
    [eventsByDay, selectedKey]
  );

  const handleDaySelect = (date) => {
    setSelectedDate(date);
  };

  const handleMonthChange = (direction) => {
    const nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + direction,
      1
    );
    setCurrentMonth(nextMonth);
    setSelectedDate((prev) =>
      prev.getFullYear() === nextMonth.getFullYear() && prev.getMonth() === nextMonth.getMonth()
        ? prev
        : nextMonth
    );
  };

  const handleCreateOrUpdate = async () => {
    if (!eventForm.title.trim() || !eventForm.date) {
      showToast('error', 'Event title and date are required.');
      return;
    }

    const payload = {
      title: eventForm.title.trim(),
      date: eventForm.date,
      type: eventForm.type,
      color: eventColors[eventForm.type] || '#0ea5e9'
    };

    try {
      if (editingEventId) {
        const { data } = await api.put(`/events/${editingEventId}`, payload);
        setEvents((prev) => prev.map((event) => (event._id === data._id ? data : event)));
        setEditingEventId(null);
        showToast('success', 'Reminder updated.');
      } else {
        const { data } = await api.post('/events', payload);
        setEvents((prev) => [...prev, data].sort((a, b) => new Date(a.date) - new Date(b.date)));
        showToast('success', 'Reminder added.');
      }

      setEventForm({ title: '', date: formatDateKey(selectedDate), type: 'exam' });
    } catch (error) {
      showToast('error', 'Event could not be saved.');
    }
  };

  const handleEdit = (event) => {
    setEditingEventId(event._id);
    setEventForm({
      title: event.title,
      date: formatDateKey(new Date(event.date)),
      type: event.type
    });
  };

  const handleCancelEdit = () => {
    setEditingEventId(null);
    setEventForm({ title: '', date: formatDateKey(selectedDate), type: 'exam' });
  };

  const handleDelete = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}`);
      setEvents((prev) => prev.filter((event) => event._id !== eventId));
      showToast('success', 'Reminder deleted.');
    } catch (error) {
      showToast('error', 'Reminder could not be deleted.');
    }
  };

  if (loading) {
    return (
      <section className="page" style={{ paddingTop: 60 }}>
        <LoadingSpinner label="Loading calendar" />
      </section>
    );
  }

  return (
    <section className="page calendar-page">
      <div className="calendar-header">
        <div>
          <p className="tag-chip">Calendar</p>
          <h1 className="hero-title">Stay ahead of deadlines</h1>
          <p className="hero-subtitle">
            Plan exams, assignments, and custom reminders with a clean monthly view.
          </p>
        </div>
        <div className="calendar-nav">
          <button className="secondary-button" type="button" onClick={() => handleMonthChange(-1)}>
            Prev
          </button>
          <span className="calendar-month">
            {currentMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button className="secondary-button" type="button" onClick={() => handleMonthChange(1)}>
            Next
          </button>
        </div>
      </div>

      <div className="calendar-layout">
        <div className="card calendar-card">
          <div className="calendar-weekdays">
            {dayLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <div className="calendar-grid">
            {calendarDays.map(({ date, inMonth }) => {
              const dateKey = formatDateKey(date);
              const dayEvents = eventsByDay[dateKey] || [];
              const isSelected = isSameDay(date, selectedDate);
              const isToday = isSameDay(date, today);

              return (
                <button
                  key={dateKey}
                  type="button"
                  className={`calendar-day${inMonth ? '' : ' is-outside'}${
                    isSelected ? ' is-selected' : ''
                  }${isToday ? ' is-today' : ''}`}
                  onClick={() => handleDaySelect(date)}
                >
                  <span className="calendar-day-number">{date.getDate()}</span>
                  {dayEvents.length ? (
                    <span className="calendar-dots">
                      {dayEvents.slice(0, 3).map((event) => (
                        <span
                          key={event._id}
                          className="calendar-dot"
                          style={{ background: event.color || eventColors[event.type] }}
                        />
                      ))}
                      {dayEvents.length > 3 ? (
                        <span className="calendar-dot calendar-dot-more">+</span>
                      ) : null}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="card calendar-side">
          <div className="calendar-side-header">
            <h3 className="section-title">Selected day</h3>
            <p className="calendar-date">{selectedDate.toLocaleDateString()}</p>
          </div>

          <div className="calendar-event-list">
            {selectedEvents.length ? (
              selectedEvents.map((event) => (
                <div key={event._id} className="calendar-event">
                  <div>
                    <p className="calendar-event-title">{event.title}</p>
                    <p className="calendar-event-meta">
                      <span className="calendar-dot" style={{ background: event.color }} />
                      {event.type}
                    </p>
                  </div>
                  <div className="calendar-event-actions">
                    <button className="secondary-button" type="button" onClick={() => handleEdit(event)}>
                      Edit
                    </button>
                    <button className="ghost-button" type="button" onClick={() => handleDelete(event._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p>No reminders for this day.</p>
            )}
          </div>

          <div className="calendar-form">
            <h3 className="section-title">{editingEventId ? 'Edit reminder' : 'Add reminder'}</h3>
            <label className="form-field">
              Title
              <input
                type="text"
                value={eventForm.title}
                onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })}
              />
            </label>
            <div className="grid grid-two">
              <label className="form-field">
                Date
                <input
                  type="date"
                  value={eventForm.date}
                  onChange={(event) => setEventForm({ ...eventForm, date: event.target.value })}
                />
              </label>
              <label className="form-field">
                Type
                <select
                  value={eventForm.type}
                  onChange={(event) => setEventForm({ ...eventForm, type: event.target.value })}
                >
                  <option value="exam">Exam</option>
                  <option value="assignment">Assignment</option>
                  <option value="custom">Custom</option>
                </select>
              </label>
            </div>
            <div className="form-actions">
              <button className="primary-button" type="button" onClick={handleCreateOrUpdate}>
                {editingEventId ? 'Save changes' : 'Add reminder'}
              </button>
              {editingEventId ? (
                <button className="secondary-button" type="button" onClick={handleCancelEdit}>
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {toast ? <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}
    </section>
  );
};

export default CalendarPage;

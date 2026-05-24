// calendarController.js - CRUD handlers for calendar events.
import CalendarEvent from '../models/CalendarEvent.js';

export const createEvent = async (req, res) => {
  try {
    const { title, date, type, color } = req.body;

    if (!title || !date) {
      return res.status(400).json({ message: 'Title and date are required' });
    }

    const event = await CalendarEvent.create({
      title,
      date,
      type,
      color,
      user: req.user._id
    });

    return res.status(201).json(event);
  } catch (error) {
    return res.status(500).json({ message: 'Event creation failed' });
  }
};

export const getEvents = async (req, res) => {
  try {
    const events = await CalendarEvent.find({ user: req.user._id }).sort({ date: 1 });
    return res.status(200).json(events);
  } catch (error) {
    return res.status(500).json({ message: 'Events fetch failed' });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await CalendarEvent.findOne({ _id: req.params.id, user: req.user._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json(event);
  } catch (error) {
    return res.status(500).json({ message: 'Event fetch failed' });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await CalendarEvent.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json(event);
  } catch (error) {
    return res.status(500).json({ message: 'Event update failed' });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await CalendarEvent.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    return res.status(200).json({ message: 'Event deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Event delete failed' });
  }
};

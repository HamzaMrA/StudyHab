// noteController.js - CRUD handlers for notes.
import Note from '../models/Note.js';
import Tag from '../models/Tag.js';

export const createNote = async (req, res) => {
  try {
    const { title, content, fontSize, fontColor, tag, topicRating } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    if (tag) {
      const tagExists = await Tag.findOne({ _id: tag, user: req.user._id });
      if (!tagExists) {
        return res.status(400).json({ message: 'Tag not found for this user' });
      }
    }

    const note = await Note.create({
      title,
      content,
      fontSize,
      fontColor,
      topicRating,
      tag: tag || null,
      author: req.user._id
    });

    const populatedNote = await note.populate('tag', 'name color rating');
    return res.status(201).json(populatedNote);
  } catch (error) {
    return res.status(500).json({ message: 'Note creation failed' });
  }
};

export const getNotes = async (req, res) => {
  try {
    const { q, tag } = req.query;
    const filter = { author: req.user._id };

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { content: { $regex: q, $options: 'i' } }
      ];
    }

    if (tag) {
      filter.tag = tag;
    }

    const notes = await Note.find(filter)
      .populate('tag', 'name color rating')
      .sort({ createdAt: -1 });

    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Notes fetch failed' });
  }
};

export const getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, author: req.user._id }).populate(
      'tag',
      'name color rating'
    );

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Note fetch failed' });
  }
};

export const updateNote = async (req, res) => {
  try {
    const { tag } = req.body;

    if (tag) {
      const tagExists = await Tag.findOne({ _id: tag, user: req.user._id });
      if (!tagExists) {
        return res.status(400).json({ message: 'Tag not found for this user' });
      }
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, author: req.user._id },
      { ...req.body },
      { new: true, runValidators: true }
    ).populate('tag', 'name color rating');

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Note update failed' });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, author: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    return res.status(200).json({ message: 'Note deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Note delete failed' });
  }
};

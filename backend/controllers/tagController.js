// tagController.js - CRUD handlers for tags.
import Tag from '../models/Tag.js';

export const createTag = async (req, res) => {
  try {
    const { name, color, rating } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Tag name is required' });
    }

    const tag = await Tag.create({
      name,
      color,
      rating,
      user: req.user._id
    });

    return res.status(201).json(tag);
  } catch (error) {
    return res.status(500).json({ message: 'Tag creation failed' });
  }
};

export const getTags = async (req, res) => {
  try {
    const tags = await Tag.find({ user: req.user._id }).sort({ rating: -1, name: 1 });
    return res.status(200).json(tags);
  } catch (error) {
    return res.status(500).json({ message: 'Tags fetch failed' });
  }
};

export const getTagById = async (req, res) => {
  try {
    const tag = await Tag.findOne({ _id: req.params.id, user: req.user._id });
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }

    return res.status(200).json(tag);
  } catch (error) {
    return res.status(500).json({ message: 'Tag fetch failed' });
  }
};

export const updateTag = async (req, res) => {
  try {
    const tag = await Tag.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body },
      { new: true, runValidators: true }
    );

    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }

    return res.status(200).json(tag);
  } catch (error) {
    return res.status(500).json({ message: 'Tag update failed' });
  }
};

export const deleteTag = async (req, res) => {
  try {
    const tag = await Tag.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }

    return res.status(200).json({ message: 'Tag deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Tag delete failed' });
  }
};

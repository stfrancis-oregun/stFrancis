import express from 'express';
import Event from '../models/Event.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

const serializeEvent = (doc) => {
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...plain,
    id: String(plain._id || plain.id),
  };
};

// GET all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events.map(serializeEvent));
  } catch (error) {
    console.error('Error reading events data:', error);
    res.status(500).json({ message: 'Error reading events data' });
  }
});

// Create an event
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, date, time, description, location, coordinator } = req.body;
    if (!title || !date || !description) {
      return res.status(400).json({ message: 'Title, date, and description are required' });
    }

    const created = await Event.create({
      title,
      date,
      time: time || '',
      description,
      location: location || '',
      coordinator: coordinator || '',
    });

    res.status(201).json(serializeEvent(created));
  } catch (error) {
    console.error('Error saving event:', error);
    res.status(500).json({ message: 'Error saving event', error: error.message });
  }
});

// Update an event
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { _id, id, createdAt, updatedAt, ...updates } = req.body;
    const updated = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(serializeEvent(updated));
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ message: 'Error updating event', error: error.message });
  }
});

// Delete an event
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ message: 'Error deleting event', error: error.message });
  }
});

export default router;

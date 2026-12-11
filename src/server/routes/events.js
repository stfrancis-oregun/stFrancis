import express from 'express';
import Event from '../models/Event.js';
import { verifyToken } from '../middleware/auth.js';
import { isValidObjectId, pickAllowedFields, safeErrorPayload } from '../lib/security.js';

const router = express.Router();

const EVENT_FIELDS = ['title', 'date', 'time', 'description', 'location', 'coordinator'];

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
    const events = await Event.find().sort({ date: 1 }).lean();
    res.json(events.map(serializeEvent));
  } catch (error) {
    console.error('Error reading events data:', error);
    res.status(500).json(safeErrorPayload('Error reading events data', error));
  }
});

// Create an event
router.post('/', verifyToken, async (req, res) => {
  try {
    const fields = pickAllowedFields(req.body, EVENT_FIELDS);
    if (!fields.title || !fields.date || !fields.description) {
      return res.status(400).json({ message: 'Title, date, and description are required' });
    }

    const created = await Event.create({
      title: String(fields.title),
      date: String(fields.date),
      time: fields.time ? String(fields.time) : '',
      description: String(fields.description),
      location: fields.location ? String(fields.location) : '',
      coordinator: fields.coordinator ? String(fields.coordinator) : '',
    });

    res.status(201).json(serializeEvent(created));
  } catch (error) {
    console.error('Error saving event:', error);
    res.status(500).json(safeErrorPayload('Error saving event', error));
  }
});

// Update an event
router.put('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const updates = pickAllowedFields(req.body, EVENT_FIELDS);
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
    res.status(500).json(safeErrorPayload('Error updating event', error));
  }
});

// Delete an event
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json(safeErrorPayload('Error deleting event', error));
  }
});

export default router;

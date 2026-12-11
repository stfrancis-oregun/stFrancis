import express from 'express';
import LiturgicalEvent from '../models/LiturgicalEvent.js';
import { verifyToken } from '../middleware/auth.js';
import { isValidObjectId, pickAllowedFields, safeErrorPayload } from '../lib/security.js';

const router = express.Router();

const LITURGICAL_FIELDS = [
  'name',
  'date',
  'description',
  'liturgicalSeason',
  'color',
  'isHighlight',
];

// Get all liturgical events
router.get('/', async (req, res) => {
  try {
    const events = await LiturgicalEvent.find().sort({ date: 1 }).lean();
    res.json(events);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Get featured liturgical event
router.get('/featured', async (req, res) => {
  try {
    const today = new Date();
    const featuredEvent = await LiturgicalEvent.findOne({
      date: { $gte: today },
      isHighlight: true,
    })
      .sort({ date: 1 })
      .lean();

    res.json(featuredEvent || {});
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

router.get('/upcoming', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const events = await LiturgicalEvent.find({
      date: { $gte: today },
    })
      .sort({ date: 1 })
      .limit(12)
      .lean();

    res.json(events);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Create new liturgical event (protected)
router.post('/', verifyToken, async (req, res) => {
  try {
    const fields = pickAllowedFields(req.body, LITURGICAL_FIELDS);
    const newEvent = new LiturgicalEvent(fields);
    const savedEvent = await newEvent.save();
    res.status(201).json(savedEvent);
  } catch (error) {
    res.status(400).json(safeErrorPayload('Validation error', error));
  }
});

// Update liturgical event (protected)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid liturgical event ID' });
    }

    const eventData = pickAllowedFields(req.body, LITURGICAL_FIELDS);
    const updatedEvent = await LiturgicalEvent.findByIdAndUpdate(
      id,
      eventData,
      { new: true, runValidators: true }
    );

    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(updatedEvent);
  } catch (error) {
    res.status(400).json(safeErrorPayload('Validation error', error));
  }
});

// Delete liturgical event (protected)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid liturgical event ID' });
    }

    const deletedEvent = await LiturgicalEvent.findByIdAndDelete(id);
    if (!deletedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

export default router;
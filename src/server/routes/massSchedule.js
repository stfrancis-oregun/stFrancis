import express from 'express';
import MassSchedule from '../models/MassSchedule.js';
import { verifyToken } from '../middleware/auth.js';
import { safeErrorPayload } from '../lib/security.js';

const router = express.Router();

// Get mass schedule
router.get('/', async (req, res) => {
  try {
    const schedule = await MassSchedule.findOne().sort({ createdAt: -1 }).lean();

    if (!schedule) {
      return res.json({
        sunday: [],
        weekday: [],
        confession: [],
        specialEvents: [],
      });
    }

    res.json({
      sunday: schedule.sunday || [],
      weekday: schedule.weekday || [],
      confession: schedule.confession || [],
      specialEvents: schedule.specialEvents || [],
    });
  } catch (error) {
    console.error('GET mass-schedule error:', error);
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Update mass schedule
router.put('/', verifyToken, async (req, res) => {
  try {
    const scheduleData = {
      sunday: Array.isArray(req.body.sunday) ? req.body.sunday : null,
      weekday: Array.isArray(req.body.weekday) ? req.body.weekday : null,
      confession: Array.isArray(req.body.confession) ? req.body.confession : [],
      specialEvents: Array.isArray(req.body.specialEvents) ? req.body.specialEvents : [],
    };

    if (!scheduleData.sunday) {
      return res.status(400).json({ message: 'Sunday data must be an array' });
    }

    if (!scheduleData.weekday) {
      return res.status(400).json({ message: 'Weekday data must be an array' });
    }

    const newSchedule = new MassSchedule(scheduleData);
    const validationError = newSchedule.validateSync();
    if (validationError) {
      return res.status(400).json(safeErrorPayload('Validation failed', validationError));
    }

    const savedSchedule = await newSchedule.save();

    res.json({
      sunday: savedSchedule.sunday,
      weekday: savedSchedule.weekday,
      confession: savedSchedule.confession,
      specialEvents: savedSchedule.specialEvents,
    });
  } catch (error) {
    console.error('PUT mass-schedule error:', error);
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

export default router;
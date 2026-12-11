import express from 'express';
import AboutSection from '../models/AboutSection.js';
import { verifyToken } from '../middleware/auth.js';
import { safeErrorPayload } from '../lib/security.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const data = await AboutSection.getAboutSection();
    res.json(data);
  } catch (error) {
    console.error('Error reading about section:', error);
    res.status(500).json(safeErrorPayload('Error reading data', error));
  }
});

router.put('/', verifyToken, async (req, res) => {
  try {
    const existing = await AboutSection.getAboutSection();
    const update = {};
    if (typeof req.body.mainDescription === 'string') {
      update.mainDescription = req.body.mainDescription;
    }
    if (typeof req.body.image === 'string') {
      update.image = req.body.image;
    }

    const updated = await AboutSection.findByIdAndUpdate(existing._id, update, {
      new: true,
      runValidators: true,
    });
    res.json(updated);
  } catch (error) {
    console.error('Error updating about section:', error);
    res.status(500).json(safeErrorPayload('Error writing data', error));
  }
});

export default router;

import express from 'express';
import authenticate from '../middleware/authenticate.js';
import FooterSetting from '../models/FooterSetting.js';
import { pickAllowedFields, safeErrorPayload } from '../lib/security.js';

const router = express.Router();

const FOOTER_FIELDS = [
  'churchInfo',
  'contactInfo',
  'officeHours',
  'massTimes',
  'quickLinks',
  'socialMedia',
];

// GET footer settings (public)
router.get('/', async (req, res) => {
  try {
    const settings = await FooterSetting.getFooterSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// PUT update footer settings (admin protected)
router.put('/', authenticate, async (req, res) => {
  try {
    let settings = await FooterSetting.findOne();
    if (!settings) {
      settings = new FooterSetting();
    }

    const updates = pickAllowedFields(req.body, FOOTER_FIELDS);
    Object.assign(settings, updates);

    await settings.save();

    res.json(settings);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

export default router;
import express from 'express';
import ParishSociety from '../models/ParishSociety.js';
import { verifyToken as authMiddleware } from '../middleware/auth.js';
import requestLogger from '../middleware/requestLogger.js';
import { isValidObjectId, pickAllowedFields, safeErrorPayload } from '../lib/security.js';

const router = express.Router();

const SOCIETY_FIELDS = [
  'name',
  'howToJoin',
  'meetingDate',
  'meetingTime',
  'coordinator',
  'contacts',
  'isActive',
];

router.use(requestLogger);

// Get all societies (public)
router.get('/', async (req, res) => {
  try {
    const societies = await ParishSociety.find({}).sort({ name: 1 }).lean();
    res.json(societies);
  } catch (error) {
    console.error('Error fetching parish societies:', error);
    res.status(500).json(safeErrorPayload('Error fetching parish societies', error));
  }
});

// Get active societies (public)
router.get('/active', async (req, res) => {
  try {
    const societies = await ParishSociety.find({ isActive: true }).sort({ name: 1 }).lean();
    res.json(societies);
  } catch (error) {
    console.error('Error fetching active societies:', error);
    res.status(500).json(safeErrorPayload('Error fetching active societies', error));
  }
});

// Admin: Create a new society
router.post('/', authMiddleware, async (req, res) => {
  try {
    const fields = pickAllowedFields(req.body, SOCIETY_FIELDS);
    const newSociety = new ParishSociety(fields);
    const validationError = newSociety.validateSync();

    if (validationError) {
      return res.status(400).json({
        message: 'Validation failed',
        ...(process.env.NODE_ENV === 'development' ? { errors: validationError.errors } : {}),
      });
    }

    await newSociety.save();
    res.status(201).json(newSociety);
  } catch (error) {
    console.error('Error creating parish society:', error);
    res.status(500).json(safeErrorPayload('Error creating parish society', error));
  }
});

// Admin: Update a society
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid society ID' });
    }

    const updates = pickAllowedFields(req.body, SOCIETY_FIELDS);
    const updatedSociety = await ParishSociety.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedSociety) {
      return res.status(404).json({ message: 'Society not found' });
    }

    res.json(updatedSociety);
  } catch (error) {
    console.error('Error updating society:', error);
    res.status(500).json(safeErrorPayload('Error updating society', error));
  }
});

// Admin: Delete a society
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid society ID' });
    }

    const deletedSociety = await ParishSociety.findByIdAndDelete(id);
    if (!deletedSociety) {
      return res.status(404).json({ message: 'Society not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting society:', error);
    res.status(500).json(safeErrorPayload('Error deleting society', error));
  }
});

// Admin: Toggle society status
router.patch('/:id/toggle-status', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid society ID' });
    }

    const society = await ParishSociety.findById(id);
    if (!society) {
      return res.status(404).json({ message: 'Society not found' });
    }

    society.isActive = !society.isActive;
    await society.save();

    res.json(society);
  } catch (error) {
    console.error('Error toggling society status:', error);
    res.status(500).json(safeErrorPayload('Error toggling society status', error));
  }
});

// Admin: Bulk update societies
router.post('/bulk-update', authMiddleware, async (req, res) => {
  try {
    const { ids, updates } = req.body;
    const validIds = Array.isArray(ids) ? ids.filter((id) => isValidObjectId(String(id))) : [];

    if (validIds.length === 0) {
      return res.status(400).json({ message: 'Invalid society IDs provided' });
    }

    const safeUpdates = pickAllowedFields(updates, SOCIETY_FIELDS);
    if (Object.keys(safeUpdates).length === 0) {
      return res.status(400).json({ message: 'No valid update fields provided' });
    }

    const result = await ParishSociety.updateMany(
      { _id: { $in: validIds } },
      safeUpdates,
      { runValidators: true }
    );

    res.json({
      success: true,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error('Error in bulk update:', error);
    res.status(500).json(safeErrorPayload('Error in bulk update', error));
  }
});

// Admin: Bulk delete societies
router.post('/bulk-delete', authMiddleware, async (req, res) => {
  try {
    const { ids } = req.body;
    const validIds = Array.isArray(ids) ? ids.filter((id) => isValidObjectId(String(id))) : [];

    if (validIds.length === 0) {
      return res.status(400).json({ message: 'Invalid society IDs provided' });
    }

    const result = await ParishSociety.deleteMany({ _id: { $in: validIds } });

    res.json({
      success: true,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error('Error in bulk delete:', error);
    res.status(500).json(safeErrorPayload('Error in bulk delete', error));
  }
});

export default router;
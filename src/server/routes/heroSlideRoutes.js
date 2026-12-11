import express from 'express';
import path from 'path';
import HeroSlide from '../models/HeroSlide.js';
import { verifyToken } from '../middleware/auth.js';
import { createSafeImageUpload, isValidObjectId, safeErrorPayload } from '../lib/security.js';

const router = express.Router();

const upload = createSafeImageUpload({
  destDir: path.join(process.cwd(), 'src/data/uploads/hero'),
  filenamePrefix: 'hero-',
});

const parseCtaSafe = (cta) => {
  if (!cta) return undefined;
  if (typeof cta === 'object') return cta;
  if (typeof cta === 'string') {
    return JSON.parse(cta);
  }
  return undefined;
};

// Get all hero slides
router.get('/', async (req, res) => {
  try {
    const slides = await HeroSlide.find({ isActive: true }).sort({ order: 1 }).lean();
    res.json(slides);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Get all slides for admin
router.get('/admin', verifyToken, async (req, res) => {
  try {
    const slides = await HeroSlide.find().sort({ order: 1 }).lean();
    res.json(slides);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Create new hero slide
router.post('/', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const { title, subtitle, description, cta } = req.body;

    let ctaData;
    try {
      ctaData = parseCtaSafe(cta);
    } catch {
      return res.status(400).json({ message: 'Invalid CTA format' });
    }

    let imagePath = '/uploads/hero/hero-1751843521698-435922948.jpeg';
    if (req.file) {
      imagePath = `/uploads/hero/${req.file.filename}`;
    }

    const maxOrderSlide = await HeroSlide.findOne().sort('-order').lean();
    const newOrder = maxOrderSlide ? maxOrderSlide.order + 1 : 0;

    const newSlide = new HeroSlide({
      title,
      subtitle,
      description,
      image: imagePath,
      ...(ctaData ? { cta: ctaData } : {}),
      order: newOrder,
    });

    const savedSlide = await newSlide.save();
    res.status(201).json(savedSlide);
  } catch (error) {
    res.status(400).json(safeErrorPayload('Validation error', error));
  }
});

// Update slide order (must come before PUT /:id)
router.put('/order/update', verifyToken, async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ message: 'orderedIds must be an array' });
    }

    const updateOperations = orderedIds
      .filter((id) => isValidObjectId(String(id)))
      .map((id, index) => ({
        updateOne: {
          filter: { _id: String(id) },
          update: { $set: { order: index } },
        },
      }));

    if (updateOperations.length > 0) {
      await HeroSlide.bulkWrite(updateOperations);
    }

    res.json({ message: 'Order updated successfully' });
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Update hero slide
router.put('/:id', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid slide ID' });
    }

    const { title, subtitle, description, cta } = req.body;

    let ctaData;
    try {
      ctaData = parseCtaSafe(cta);
    } catch {
      return res.status(400).json({ message: 'Invalid CTA format' });
    }

    const updateData = {
      ...(title !== undefined ? { title } : {}),
      ...(subtitle !== undefined ? { subtitle } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(ctaData !== undefined ? { cta: ctaData } : {}),
    };

    if (req.file) {
      updateData.image = `/uploads/hero/${req.file.filename}`;
    }

    const updatedSlide = await HeroSlide.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedSlide) {
      return res.status(404).json({ message: 'Slide not found' });
    }

    res.json(updatedSlide);
  } catch (error) {
    console.error('Error updating slide:', error);
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Delete hero slide
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid slide ID' });
    }

    const deletedSlide = await HeroSlide.findByIdAndDelete(id);
    if (!deletedSlide) {
      return res.status(404).json({ message: 'Slide not found' });
    }

    await HeroSlide.updateMany(
      { order: { $gt: deletedSlide.order } },
      { $inc: { order: -1 } }
    );

    res.json({ message: 'Slide deleted successfully' });
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

export default router;
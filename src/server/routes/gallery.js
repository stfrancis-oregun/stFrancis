import express from 'express';
import fs from 'fs';
import path from 'path';
import GalleryItem from '../models/GalleryItem.js';
import { verifyToken } from '../middleware/auth.js';
import {
  createSafeImageUpload,
  isValidObjectId,
  pickAllowedFields,
  resolveSafeFileInDir,
  safeErrorPayload,
} from '../lib/security.js';

const uploadsDir = path.resolve(process.cwd(), 'src/data/uploads');
const upload = createSafeImageUpload({ destDir: uploadsDir });

const GALLERY_FIELDS = ['url', 'title', 'description', 'category', 'isActive', 'dateAdded', 'order'];

const serializeItem = (doc) => {
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...plain,
    id: String(plain._id || plain.id),
  };
};

const router = express.Router();

// GET all gallery images
router.get('/', async (req, res) => {
  try {
    const items = await GalleryItem.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json(items.map(serializeItem));
  } catch (error) {
    console.error('Error reading gallery data:', error);
    res.status(500).json(safeErrorPayload('Error reading gallery data', error));
  }
});

// Upload image endpoint
router.post('/upload', verifyToken, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded or invalid file type' });
  }

  const fullUrl = `/uploads/${req.file.filename}`;
  res.json({
    url: fullUrl,
    filename: req.file.filename,
  });
});

// Create gallery item
router.post('/', verifyToken, async (req, res) => {
  try {
    const fields = pickAllowedFields(req.body, GALLERY_FIELDS);
    if (!fields.url) {
      return res.status(400).json({ message: 'Image URL is required' });
    }

    const lastItem = await GalleryItem.findOne().sort({ order: -1 }).lean();
    const nextOrder = lastItem && typeof lastItem.order === 'number' ? lastItem.order + 1 : 0;

    const created = await GalleryItem.create({
      url: String(fields.url),
      title: fields.title ? String(fields.title) : '',
      description: fields.description ? String(fields.description) : '',
      category: fields.category ? String(fields.category) : 'general',
      isActive: fields.isActive !== undefined ? Boolean(fields.isActive) : true,
      dateAdded: new Date().toISOString().split('T')[0],
      order: nextOrder,
    });

    res.status(201).json(serializeItem(created));
  } catch (error) {
    console.error('Error saving gallery image:', error);
    res.status(500).json(safeErrorPayload('Error saving gallery image', error));
  }
});

// Reorder gallery items (must come before PUT /:id)
router.put('/reorder', verifyToken, async (req, res) => {
  try {
    const items = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Invalid request format' });
    }

    const ops = [];
    for (let i = 0; i < items.length; i += 1) {
      const id = items[i]?._id || items[i]?.id || items[i];
      if (isValidObjectId(String(id))) {
        ops.push({
          updateOne: {
            filter: { _id: String(id) },
            update: { $set: { order: i } },
          },
        });
      }
    }

    if (ops.length > 0) {
      await GalleryItem.bulkWrite(ops);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error reordering gallery:', error);
    res.status(500).json(safeErrorPayload('Error reordering gallery', error));
  }
});

// Update gallery item (title, description, category, isActive, url)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid gallery item ID' });
    }

    const updates = pickAllowedFields(req.body, GALLERY_FIELDS);
    const updated = await GalleryItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: 'Image not found' });
    }

    res.json(serializeItem(updated));
  } catch (error) {
    console.error('Error updating gallery image:', error);
    res.status(500).json(safeErrorPayload('Error updating gallery image', error));
  }
});

// DELETE gallery item
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid gallery item ID' });
    }

    const image = await GalleryItem.findByIdAndDelete(req.params.id);
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }

    if (image.url && image.url.startsWith('/uploads/')) {
      const filePath = resolveSafeFileInDir(uploadsDir, image.url);
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json(safeErrorPayload('Error deleting image', error));
  }
});

export default router;

import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import GalleryItem from '../models/GalleryItem.js';
import { verifyToken } from '../middleware/auth.js';

const uploadsDir = path.resolve(process.cwd(), 'src/data/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = allowedTypes.test(file.mimetype);
    cb(null, ext && mime);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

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
    const items = await GalleryItem.find().sort({ order: 1, createdAt: 1 });
    res.json(items.map(serializeItem));
  } catch (error) {
    console.error('Error reading gallery data:', error);
    res.status(500).json({ message: 'Error reading gallery data' });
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
    const { url, title, description, category, isActive } = req.body;
    if (!url) {
      return res.status(400).json({ message: 'Image URL is required' });
    }

    const lastItem = await GalleryItem.findOne().sort({ order: -1 });
    const nextOrder = lastItem && typeof lastItem.order === 'number' ? lastItem.order + 1 : 0;

    const created = await GalleryItem.create({
      url,
      title: title || '',
      description: description || '',
      category: category || 'general',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      dateAdded: new Date().toISOString().split('T')[0],
      order: nextOrder,
    });

    res.status(201).json(serializeItem(created));
  } catch (error) {
    console.error('Error saving gallery image:', error);
    res.status(500).json({ message: 'Error saving gallery image', error: error.message });
  }
});

// Reorder gallery items (must come before PUT /:id)
router.put('/reorder', verifyToken, async (req, res) => {
  try {
    const items = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Invalid request format' });
    }

    for (let i = 0; i < items.length; i += 1) {
      const id = items[i]._id || items[i].id || items[i];
      if (id) {
        await GalleryItem.findByIdAndUpdate(id, { order: i });
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error reordering gallery:', error);
    res.status(500).json({ message: 'Error reordering gallery', error: error.message });
  }
});

// Update gallery item (title, description, category, isActive, url)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { _id, id, file, previewUrl, createdAt, updatedAt, ...updates } = req.body;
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
    res.status(500).json({ message: 'Error updating gallery image', error: error.message });
  }
});

// DELETE gallery item
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const image = await GalleryItem.findByIdAndDelete(req.params.id);
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }

    if (image.url && image.url.startsWith('/uploads/')) {
      const filename = image.url.split('/').pop();
      const filePath = path.join(uploadsDir, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ message: 'Error deleting image', error: error.message });
  }
});

export default router;

import express from 'express';
import fs from 'fs';
import path from 'path';
import DonationCategory from '../models/DonationCategory.js';
import HeroContent from '../models/HeroContent.js';
import { verifyToken as authMiddleware } from '../middleware/auth.js';
import {
  createSafeImageUpload,
  isValidObjectId,
  pickAllowedFields,
  resolveSafeFileInDir,
  safeErrorPayload,
} from '../lib/security.js';

const uploadsDir = path.resolve(process.cwd(), 'uploads');
const altUploadsDir = path.resolve(process.cwd(), 'src/data/uploads');

if (!fs.existsSync(altUploadsDir)) {
  fs.mkdirSync(altUploadsDir, { recursive: true });
}

const upload = createSafeImageUpload({
  destDir: uploadsDir,
  filenamePrefix: 'donation-',
});

const CATEGORY_FIELDS = ['title', 'image', 'bankName', 'accountNumber', 'accountName', 'theme', 'status'];
const HERO_FIELDS = [
  'title',
  'titleHighlight',
  'paragraph1',
  'paragraph2',
  'paragraph3',
  'paragraph4',
  'buttonText',
];

const router = express.Router();

// Get active donation categories (public)
router.get('/categories', async (req, res) => {
  try {
    const categories = await DonationCategory.find({ status: 'Active' }).lean();
    res.json(categories);
  } catch (error) {
    console.error('Error fetching donation categories:', error);
    res.status(500).json(safeErrorPayload('Error fetching donation categories', error));
  }
});

// Get all donation categories including inactive (admin)
router.get('/categories/all', authMiddleware, async (req, res) => {
  try {
    const categories = await DonationCategory.find().lean();
    res.json(categories);
  } catch (error) {
    console.error('Error fetching all donation categories:', error);
    res.status(500).json(safeErrorPayload('Error fetching donation categories', error));
  }
});

// Get hero content (public)
router.get('/hero', async (req, res) => {
  try {
    const heroContent = await HeroContent.getHeroContent();
    res.json(heroContent);
  } catch (error) {
    console.error('Error fetching hero content:', error);
    res.status(500).json(safeErrorPayload('Error fetching hero content', error));
  }
});

// Upload image endpoint
router.post('/upload', authMiddleware, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded or invalid file type' });
  }

  const imageUrl = `/uploads/${req.file.filename}`;

  try {
    const altFilePath = resolveSafeFileInDir(altUploadsDir, req.file.filename);
    if (altFilePath) {
      fs.copyFileSync(req.file.path, altFilePath);
    }
  } catch (error) {
    console.warn('Warning: Could not copy file to alternative location:', error.message);
  }

  res.json({
    url: imageUrl,
    filename: req.file.filename,
  });
});

// Admin: Create a new donation category with image upload
router.post('/categories', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const fields = pickAllowedFields(req.body, CATEGORY_FIELDS);

    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    try {
      const altFilePath = resolveSafeFileInDir(altUploadsDir, req.file.filename);
      if (altFilePath) {
        fs.copyFileSync(req.file.path, altFilePath);
      }
    } catch (error) {
      console.warn('Warning: Could not copy file to alternative location:', error.message);
    }

    const newCategory = new DonationCategory({
      ...fields,
      image: imageUrl,
    });

    await newCategory.save();
    res.status(201).json(newCategory);
  } catch (error) {
    console.error('Error creating donation category:', error);

    if (req.file) {
      try {
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        const altFilePath = resolveSafeFileInDir(altUploadsDir, req.file.filename);
        if (altFilePath && fs.existsSync(altFilePath)) {
          fs.unlinkSync(altFilePath);
        }
      } catch (cleanupError) {
        console.warn('Warning: Could not clean up files after error:', cleanupError.message);
      }
    }

    res.status(500).json(safeErrorPayload('Error creating donation category', error));
  }
});

// Admin: Update a donation category
router.put('/categories/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid donation category ID' });
    }

    const updates = pickAllowedFields(req.body, CATEGORY_FIELDS);
    const updatedCategory = await DonationCategory.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updatedCategory) {
      return res.status(404).json({ message: 'Donation category not found' });
    }
    res.json(updatedCategory);
  } catch (error) {
    console.error('Error updating donation category:', error);
    res.status(500).json(safeErrorPayload('Error updating donation category', error));
  }
});

// Admin: Delete a donation category
router.delete('/categories/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid donation category ID' });
    }

    const deletedCategory = await DonationCategory.findByIdAndDelete(id);
    if (!deletedCategory) {
      return res.status(404).json({ message: 'Donation category not found' });
    }

    if (deletedCategory.image && deletedCategory.image.startsWith('/uploads/')) {
      const mainFilePath = resolveSafeFileInDir(uploadsDir, deletedCategory.image);
      if (mainFilePath && fs.existsSync(mainFilePath)) {
        fs.unlinkSync(mainFilePath);
      }

      const altFilePath = resolveSafeFileInDir(altUploadsDir, deletedCategory.image);
      if (altFilePath && fs.existsSync(altFilePath)) {
        fs.unlinkSync(altFilePath);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting donation category:', error);
    res.status(500).json(safeErrorPayload('Error deleting donation category', error));
  }
});

// Admin: Update hero content
router.put('/hero', authMiddleware, async (req, res) => {
  try {
    const heroContent = await HeroContent.getHeroContent();
    const updates = pickAllowedFields(req.body, HERO_FIELDS);
    const updatedHeroContent = await HeroContent.findByIdAndUpdate(heroContent._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json(updatedHeroContent);
  } catch (error) {
    console.error('Error updating hero content:', error);
    res.status(500).json(safeErrorPayload('Error updating hero content', error));
  }
});

export default router;
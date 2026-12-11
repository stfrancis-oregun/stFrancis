import express from 'express';
import path from 'path';
import DonationSection from '../models/PostSection.js';
import { verifyToken } from '../middleware/auth.js';
import { createSafeImageUpload, isValidObjectId, safeErrorPayload } from '../lib/security.js';

const router = express.Router();

const uploadsDir = path.resolve(process.cwd(), 'uploads');
const upload = createSafeImageUpload({
  destDir: uploadsDir,
  filenamePrefix: 'blog-',
});

// Upload blog post image (stores file on disk, keeps MongoDB lightweight)
router.post('/upload', verifyToken, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file uploaded or invalid file type' });
  }
  res.json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
});

// Get all blog posts
router.get('/', async (req, res) => {
  try {
    const donationSections = await DonationSection.find().sort({ createdAt: -1 }).lean();
    res.json(donationSections);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Get single blog post
router.get('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }
    const donationSection = await DonationSection.findById(req.params.id).lean();
    if (!donationSection) {
      return res.status(404).json({ message: 'Blog post not found' });
    }
    res.json(donationSection);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Create new blog post (protected)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { header, paragraph, images } = req.body;

    if (
      typeof header !== 'string' ||
      !header.trim() ||
      typeof paragraph !== 'string' ||
      !paragraph.trim()
    ) {
      return res.status(400).json({ message: 'Post title and content are required' });
    }

    const sanitizedImages = Array.isArray(images)
      ? images
          .filter((img) => img && img.url)
          .map((img) => ({
            url: String(img.url),
            alt: String(img.alt || ''),
            isActive: Boolean(img.isActive),
          }))
      : [];

    const activeImages = sanitizedImages.filter((img) => img.isActive);
    if (activeImages.length > 1) {
      return res.status(400).json({ message: 'Only one image can be active' });
    }

    const newDonationSection = new DonationSection({
      header: header.trim(),
      paragraph,
      images: sanitizedImages,
    });

    const savedSection = await newDonationSection.save();
    res.status(201).json(savedSection);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Update blog post (protected)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const { header, paragraph, images } = req.body;

    if (
      typeof header !== 'string' ||
      !header.trim() ||
      typeof paragraph !== 'string' ||
      !paragraph.trim()
    ) {
      return res.status(400).json({ message: 'Post title and content are required' });
    }

    const sanitizedImages = Array.isArray(images)
      ? images
          .filter((img) => img && img.url)
          .map((img) => ({
            url: String(img.url),
            alt: String(img.alt || ''),
            isActive: Boolean(img.isActive),
          }))
      : [];

    const activeImages = sanitizedImages.filter((img) => img.isActive);
    if (activeImages.length > 1) {
      return res.status(400).json({ message: 'Only one image can be active' });
    }

    const updatedSection = await DonationSection.findByIdAndUpdate(
      req.params.id,
      {
        header: header.trim(),
        paragraph,
        images: sanitizedImages,
        updatedAt: Date.now(),
      },
      { new: true, runValidators: true }
    );

    if (!updatedSection) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    res.json(updatedSection);
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Delete blog post (protected)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const deletedSection = await DonationSection.findByIdAndDelete(req.params.id);

    if (!deletedSection) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    res.json({ message: 'Blog post deleted successfully' });
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

export default router;
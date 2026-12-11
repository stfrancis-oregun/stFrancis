import express from 'express';
import Contact from '../models/Contact.js';
import { verifyToken } from '../middleware/auth.js';
import { safeErrorPayload } from '../lib/security.js';

const router = express.Router();

// Get contact information
router.get('/', async (req, res) => {
  try {
    const contact = await Contact.getContactInfo();
    res.json({
      address: contact.address,
      phone: contact.phone,
      email: contact.email,
    });
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

// Update contact information (Admin)
router.put('/', verifyToken, async (req, res) => {
  try {
    const { address, phone, email } = req.body;

    if (
      typeof address !== 'string' ||
      typeof phone !== 'string' ||
      typeof email !== 'string' ||
      !address.trim() ||
      !phone.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({ message: 'Valid address, phone, and email are required' });
    }

    let contact = await Contact.findOne();
    if (!contact) {
      contact = new Contact();
    }

    contact.address = address.trim();
    contact.phone = phone.trim();
    contact.email = email.trim();

    await contact.save();

    res.json({
      message: 'Contact information updated successfully',
      contact: {
        address: contact.address,
        phone: contact.phone,
        email: contact.email,
      },
    });
  } catch (error) {
    res.status(500).json(safeErrorPayload('Server error', error));
  }
});

export default router;
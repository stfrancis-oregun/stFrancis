import express from 'express';
import nodemailer from 'nodemailer';
import { google } from 'googleapis';
import dotenv from 'dotenv';
import PrayerRequest from '../models/PrayerRequest.js';
import { verifyToken } from '../middleware/auth.js';
import { escapeHtml, isValidObjectId, safeErrorPayload } from '../lib/security.js';

dotenv.config();

const router = express.Router();

const createTransporter = async () => {
  if (process.env.CLIENT_ID && process.env.CLIENT_SECRET && process.env.REFRESH_TOKEN) {
    const oAuth2Client = new google.auth.OAuth2(
      process.env.CLIENT_ID,
      process.env.CLIENT_SECRET,
      process.env.REDIRECT_URI
    );
    oAuth2Client.setCredentials({ refresh_token: process.env.REFRESH_TOKEN });
    const accessToken = await oAuth2Client.getAccessToken();

    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN,
        accessToken: accessToken.token,
      },
    });
  }

  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  return null;
};

// Admin: Get all prayer requests
router.get('/', verifyToken, async (req, res) => {
  try {
    const requests = await PrayerRequest.find().sort({ createdAt: -1 }).limit(500);
    res.json(requests);
  } catch (error) {
    console.error('Error fetching prayer requests:', error);
    res.status(500).json(safeErrorPayload('Failed to load prayer requests', error));
  }
});

// Public: Submit prayer request
router.post('/', async (req, res) => {
  try {
    const { name, email, prayerRequest } = req.body;

    if (typeof prayerRequest !== 'string' || !prayerRequest.trim()) {
      return res.status(400).json({
        message: 'Prayer request content is required',
      });
    }

    const trimmedPrayer = prayerRequest.trim();
    if (trimmedPrayer.length > 4000) {
      return res.status(400).json({
        message: 'Prayer request must be 4000 characters or fewer',
      });
    }

    const trimmedName = typeof name === 'string' && name.trim() ? name.trim().slice(0, 120) : 'Anonymous';
    const trimmedEmail = typeof email === 'string' ? email.trim().slice(0, 160) : '';

    const saved = await PrayerRequest.create({
      name: trimmedName,
      email: trimmedEmail,
      prayerRequest: trimmedPrayer,
      status: 'pending',
    });

    const requesterInfo = saved.name !== 'Anonymous'
      ? `${saved.name}${saved.email ? ` (${saved.email})` : ''}`
      : saved.email
        ? `Anonymous (${saved.email})`
        : 'Anonymous';

    const mailOptions = {
      from: `Church Website <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: 'New Prayer Request Received',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #92400e; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">
            New Prayer Request
          </h2>
          <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin-top: 20px;">
            <h3 style="color: #1f2937; margin-top: 0;">From:</h3>
            <p style="font-size: 16px; color: #4b5563;">${escapeHtml(requesterInfo)}</p>
            <h3 style="color: #1f2937; margin-top: 20px;">Prayer Request:</h3>
            <p style="font-size: 16px; color: #4b5563; white-space: pre-wrap;">${escapeHtml(saved.prayerRequest)}</p>
          </div>
          <p style="color: #6b7280; font-size: 14px; margin-top: 30px; text-align: center;">
            This request was submitted through the church website at ${escapeHtml(new Date().toLocaleString())}
          </p>
        </div>
      `,
    };

    if (process.env.ADMIN_EMAIL && process.env.EMAIL_USER) {
      try {
        const transporter = await createTransporter();
        if (transporter) {
          await transporter.sendMail(mailOptions);
        }
      } catch (mailError) {
        console.warn('Email delivery skipped/failed (request saved in DB):', mailError.message);
      }
    }

    res.status(201).json({
      message: 'Prayer request submitted successfully',
      request: saved,
    });
  } catch (error) {
    console.error('Prayer request error:', error);
    res.status(500).json(safeErrorPayload('Failed to submit prayer request', error));
  }
});

// Admin: Update prayer request status or pastoral note
router.patch('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid prayer request ID' });
    }

    const updates = {};
    if (req.body.status && ['pending', 'in-progress', 'completed'].includes(req.body.status)) {
      updates.status = req.body.status;
    }
    if (typeof req.body.response === 'string') {
      updates.response = req.body.response.slice(0, 4000);
    }

    const updated = await PrayerRequest.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: 'Prayer request not found' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Error updating prayer request:', error);
    res.status(500).json(safeErrorPayload('Failed to update prayer request', error));
  }
});

// Admin: Delete prayer request
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid prayer request ID' });
    }

    const deleted = await PrayerRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Prayer request not found' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting prayer request:', error);
    res.status(500).json(safeErrorPayload('Failed to delete prayer request', error));
  }
});

export default router;

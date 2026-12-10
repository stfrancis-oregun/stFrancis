import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

const extractToken = (req) => {
  let token = req.cookies?.token || req.headers.authorization;
  if (token && token.startsWith('Bearer ')) {
    token = token.split(' ')[1];
  }
  return token;
};

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    let user = await User.findOne({ username });

    // Bootstrap default admin only if no users exist yet in the database
    if (!user) {
      const anyUser = await User.findOne();
      if (!anyUser) {
        const defaultUser = process.env.ADMIN_USERNAME || 'admin';
        const defaultPass = process.env.ADMIN_PASSWORD || 'church2025';
        if (username === defaultUser && password === defaultPass) {
          const hashedPassword = await bcrypt.hash(defaultPass, 10);
          user = await User.create({ username: defaultUser, password: hashedPassword });
        }
      }
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: String(user._id), username: user.username },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 3600000,
    });

    res.json({
      token,
      message: 'Login successful',
      user: { id: user._id, username: user.username },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/verify', async (req, res) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(200).json({ isAuthenticated: false, message: 'No token found' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
      res.status(200).json({
        isAuthenticated: true,
        message: 'Token valid',
        user: { id: decoded.id, username: decoded.username },
      });
    } catch (tokenError) {
      if (tokenError.name === 'TokenExpiredError') {
        return res.status(200).json({ isAuthenticated: false, message: 'Token expired' });
      }
      return res.status(200).json({ isAuthenticated: false, message: 'Invalid token' });
    }
  } catch (error) {
    console.error('Verify route error:', error);
    res.status(500).json({ isAuthenticated: false, message: 'Server error' });
  }
});

router.put('/change-credentials', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body;

    if (!currentPassword) {
      return res.status(400).json({ message: 'Current password is required' });
    }

    let user = await User.findById(req.user.id);
    if (!user && req.user.username) {
      user = await User.findOne({ username: req.user.username });
    }
    if (!user) {
      user = await User.findOne();
    }
    if (!user) {
      return res.status(404).json({ message: 'Admin user not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const updates = {};
    if (newUsername && newUsername.trim()) {
      updates.username = newUsername.trim();
    }
    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      }
      updates.password = await bcrypt.hash(newPassword, 10);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Provide a new username or password to update' });
    }

    const updatedUser = await User.findByIdAndUpdate(user._id, updates, { new: true });

    const token = jwt.sign(
      { id: String(updatedUser._id), username: updatedUser.username },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Admin credentials updated successfully',
      token,
      user: { id: updatedUser._id, username: updatedUser.username },
    });
  } catch (error) {
    console.error('Change credentials error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  res.json({ message: 'Logged out successfully' });
});

export default router;

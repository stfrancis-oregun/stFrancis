import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { rateLimit } from 'express-rate-limit';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import authRoutes from './routes/auth.js';
import massScheduleRoutes from './routes/massSchedule.js';
import aboutSectionRoutes from './routes/aboutSectionRoutes.js';
import eventsRoutes from './routes/events.js';
import galleryRouter from './routes/gallery.js';
import prayerRequestRoutes from './routes/prayerRequests.js';
import donationSectionRoutes from './routes/postSectionRoutes.js';
import donationROutes from './routes/donationSectionRoutes.js';
import liturgicalCalendarRoutes from './routes/liturgicalCalendarRoutes.js';
import heroSlideRoutes from './routes/heroSlideRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import footerRoutes from './routes/footerRoutes.js';
import parishSocietyRoutes from './routes/parishSocietyRoutes.js';
import MassSchedule from './models/MassSchedule.js';
import { setDbMode, getDbState } from './lib/dbState.js';
import { ensureSeedData } from './data/seedData.js';
import { verifyToken } from './middleware/auth.js';
import { sanitizeRequestMiddleware } from './lib/security.js';
import { publicReadCache, invalidatePublicCache, getCacheStats } from './lib/cache.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(compression({ threshold: 1024 }));

const extraOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const corsOptions = {
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'https://distinct-stranger-production.up.railway.app',
    'https://stfrancis-1.onrender.com',
    'https://stfrancis-52b1.onrender.com',
    'https://st-francis-cc-oregun.ng',
    'https://www.st-francis-cc-oregun.ng',
    ...extraOrigins,
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH', 'HEAD'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Accept',
    'Origin',
    'X-Requested-With',
    'Cache-Control',
    'Pragma',
    'Expires',
    'If-None-Match',
    'If-Modified-Since',
  ],
  exposedHeaders: ['Content-Length', 'Content-Type', 'Cache-Control', 'ETag', 'Last-Modified'],
  optionsSuccessStatus: 200,
  maxAge: 86400,
};

app.use(cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(sanitizeRequestMiddleware);

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
  message: { message: 'Too many requests. Please slow down and try again shortly.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

const prayerPostLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method !== 'POST',
  message: { message: 'Too many prayer requests submitted recently. Please wait a few minutes.' },
});

app.use('/api', apiLimiter);

const invalidateOnMutation = (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        invalidatePublicCache();
      }
    });
  }
  next();
};

const uploadsPath = path.resolve(process.cwd(), 'uploads');
const altUploadsPath = path.resolve(process.cwd(), 'src/data/uploads');
const heroUploadsPath = path.join(uploadsPath, 'hero');
const altHeroUploadsPath = path.join(altUploadsPath, 'hero');

for (const dir of [uploadsPath, altUploadsPath, heroUploadsPath, altHeroUploadsPath]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

app.use('/uploads', (req, res, next) => {
  try {
    const decoded = decodeURIComponent(req.path);
    if (decoded.includes('..') || decoded.includes('\0')) {
      return res.status(400).json({ message: 'Invalid file path' });
    }
  } catch {
    return res.status(400).json({ message: 'Invalid file path' });
  }
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Access-Control-Allow-Origin', '*');
  next();
});

const staticUploadOptions = {
  maxAge: '7d',
  etag: true,
  lastModified: true,
  dotfiles: 'deny',
  setHeaders: (res) => {
    res.set('Cache-Control', 'public, max-age=604800');
  },
};

app.use('/uploads', express.static(uploadsPath, staticUploadOptions));
if (fs.existsSync(altUploadsPath)) {
  app.use('/uploads', express.static(altUploadsPath, staticUploadOptions));
}

const connectDB = async () => {
  if (process.env.DB_MODE === 'local' || !process.env.MONGO_URI) {
    const reason =
      process.env.DB_MODE === 'local' ? 'DB_MODE=local' : 'MONGO_URI is not configured';
    setDbMode('local', reason);
    console.log(`Running in LOCAL JSON database mode (${reason})`);
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    setDbMode('mongodb', null);
    console.log('MongoDB connected successfully');
  } catch (error) {
    setDbMode('local', error.message);
    console.warn('MongoDB unavailable — falling back to LOCAL JSON database mode:', error.message);
  }
};

const publicCache = publicReadCache(60_000);

try {
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/change-credentials', authLimiter);
  app.use('/api/auth', authRoutes);

  app.use('/api/prayer-requests', prayerPostLimiter, prayerRequestRoutes);

  app.use('/api/mass-schedule', invalidateOnMutation, publicCache, massScheduleRoutes);
  app.use('/api/about-section', invalidateOnMutation, publicCache, aboutSectionRoutes);
  app.use('/api/events', invalidateOnMutation, publicCache, eventsRoutes);
  app.use('/api/gallery', invalidateOnMutation, publicCache, galleryRouter);
  app.use('/api/donation-sections', invalidateOnMutation, publicCache, donationSectionRoutes);
  app.use('/api/liturgical-calendar', invalidateOnMutation, publicCache, liturgicalCalendarRoutes);
  app.use('/api/hero-slides', invalidateOnMutation, publicCache, heroSlideRoutes);
  app.use('/api/contact', invalidateOnMutation, publicCache, contactRoutes);
  app.use('/api/footer', invalidateOnMutation, publicCache, footerRoutes);
  app.use('/api/donations-sections', invalidateOnMutation, publicCache, donationROutes);
  app.use('/api/parish-societies', invalidateOnMutation, publicCache, parishSocietyRoutes);
} catch (err) {
  console.error('Error loading route:', err);
}

app.get('/api/debug/uploads', verifyToken, (req, res) => {
  try {
    const paths = [uploadsPath, altUploadsPath];
    const result = {};

    paths.forEach((dirPath, index) => {
      if (fs.existsSync(dirPath)) {
        const files = fs.readdirSync(dirPath);
        result[`path_${index}`] = {
          exists: true,
          files: files.length,
          fileList: files.slice(0, 10),
        };
      } else {
        result[`path_${index}`] = {
          exists: false,
        };
      }
    });

    res.json(result);
  } catch {
    res.status(500).json({ message: 'Failed to inspect uploads' });
  }
});

const scheduleCleanup = async () => {
  try {
    const schedules = await MassSchedule.find().sort({ createdAt: -1 });
    if (schedules.length > 5) {
      const idsToDelete = schedules.slice(5).map((s) => s._id);
      await MassSchedule.deleteMany({
        _id: { $in: idsToDelete },
      });
      console.log(`Cleaned up ${idsToDelete.length} old mass schedules`);
    }
  } catch (error) {
    console.error('Schedule cleanup error:', error);
  }
};

app.get('/api/health', (req, res) => {
  const dbState = getDbState();
  res.set('Cache-Control', 'no-store');
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    dbMode: dbState.mode,
    dbNote: dbState.reason,
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime(),
    cache: getCacheStats(),
  });
});

app.get('/test', (req, res) => {
  res.json({
    message: 'Server is working!',
    timestamp: new Date().toISOString(),
  });
});

app.options('*', cors(corsOptions));

app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found',
    path: req.path,
    method: req.method,
  });
});

app.use((err, req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Uploaded file is too large (max 5MB)' });
  }
  if (err?.name === 'MulterError' || (err?.message && err.message.includes('image files are allowed'))) {
    return res.status(400).json({ message: err.message || 'Invalid file upload' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON request body' });
  }

  console.error('Unhandled request error:', err.message);

  res.status(err.status || 500).json({
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' ? { error: err.message } : {}),
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

let httpServer = null;

const shutdown = async (signal) => {
  console.log(`${signal} received, shutting down gracefully`);
  if (httpServer) {
    httpServer.close(() => {
      console.log('HTTP server closed');
    });
  }
  await mongoose.connection.close();
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

const startServer = async () => {
  try {
    await connectDB();

    const seedStatus = await ensureSeedData();
    console.log('Seed check:', seedStatus);

    await scheduleCleanup();

    const cleanupInterval = setInterval(scheduleCleanup, 24 * 60 * 60 * 1000);
    cleanupInterval.unref();

    httpServer = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`MongoDB URI: ${process.env.MONGO_URI ? 'Set' : 'Not set'}`);
    });

    httpServer.keepAliveTimeout = 65000;
    httpServer.headersTimeout = 66000;
    httpServer.requestTimeout = 30000;
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
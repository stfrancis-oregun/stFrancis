import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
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

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
    'If-Modified-Since'
  ],
  exposedHeaders: [
    'Content-Length', 
    'Content-Type',
    'Cache-Control',
    'ETag',
    'Last-Modified'
  ],
  optionsSuccessStatus: 200,
  maxAge: 86400,
};

app.use(cors(corsOptions));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

const uploadsPath = path.resolve(process.cwd(), 'uploads');
const altUploadsPath = path.resolve(process.cwd(), 'src/data/uploads');

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
  console.log('Created uploads directory:', uploadsPath);
}

if (!fs.existsSync(altUploadsPath)) {
  fs.mkdirSync(altUploadsPath, { recursive: true });
  console.log('Created alternative uploads directory:', altUploadsPath);
}

console.log('Main uploads directory:', uploadsPath);
console.log('Alternative uploads directory:', altUploadsPath);

const heroUploadsPath = path.join(uploadsPath, 'hero');
const altHeroUploadsPath = path.join(altUploadsPath, 'hero');

if (!fs.existsSync(heroUploadsPath)) {
  fs.mkdirSync(heroUploadsPath, { recursive: true });
}
if (!fs.existsSync(altHeroUploadsPath)) {
  fs.mkdirSync(altHeroUploadsPath, { recursive: true });
}

const staticMiddleware = (req, res, next) => {
  const filePath = req.path.replace(/^\/uploads\//, '').replace(/^\/+/, '');

  const possiblePaths = [
    path.join(uploadsPath, filePath),
    path.join(altUploadsPath, filePath),
    path.join(__dirname, 'uploads', filePath),
    path.join(__dirname, '..', 'uploads', filePath),
    path.resolve(__dirname, '../../uploads', filePath),
    path.join(process.cwd(), 'uploads', filePath)
  ];

  for (const fullPath of possiblePaths) {
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      return res.sendFile(fullPath);
    }
  }

  next();
};

app.use('/uploads', staticMiddleware);

app.use('/uploads', express.static(uploadsPath, {
  maxAge: '1d',
  etag: true,
  lastModified: true,
  setHeaders: (res, path) => {
    if (path.endsWith('.jpg') || path.endsWith('.jpeg') || path.endsWith('.png') || path.endsWith('.webp')) {
      res.set('Cache-Control', 'public, max-age=86400');
      res.set('Access-Control-Allow-Origin', '*');
    }
  }
}));

if (fs.existsSync(altUploadsPath)) {
  app.use('/uploads', express.static(altUploadsPath, {
    maxAge: '1d',
    etag: true,
    lastModified: true
  }));
}

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);

  if (req.path.startsWith('/uploads/')) {
    console.log(`Upload request for: ${req.path}`);
    console.log(`Full URL: ${req.protocol}://${req.get('host')}${req.originalUrl}`);
  }

  next();
});

app.use((req, res, next) => {
  if (req.path.startsWith('/uploads/')) {
    res.set('Cache-Control', 'public, max-age=86400');
    res.set('ETag', `"${Date.now()}"`);
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  }

  if (req.path.startsWith('/api/') && req.method === 'GET') {
    res.set('Cache-Control', 'no-cache');
  }

  next();
});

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

try {
  app.use('/api/auth', authRoutes);
  console.log('authRoutes loaded');

  app.use('/api/mass-schedule', massScheduleRoutes);
  console.log('massScheduleRoutes loaded');

  app.use('/api/about-section', aboutSectionRoutes);
  console.log('aboutSectionRoutes loaded');

  app.use('/api/events', eventsRoutes);
  console.log('eventsRoutes loaded');

  app.use('/api/gallery', galleryRouter);
  console.log('galleryRouter loaded');

  app.use('/api/prayer-requests', prayerRequestRoutes);
  console.log('prayerRequestRoutes loaded');

  app.use('/api/donation-sections', donationSectionRoutes);
  console.log('donationSectionRoutes loaded');

  app.use('/api/liturgical-calendar', liturgicalCalendarRoutes);
  console.log('liturgicalCalendarRoutes loaded');

  app.use('/api/hero-slides', heroSlideRoutes);
  console.log('heroSlideRoutes loaded');

  app.use('/api/contact', contactRoutes);
  console.log('contactRoutes loaded');

  app.use('/api/footer', footerRoutes);
  console.log('footerRoutes loaded');

  app.use('/api/donations-sections', donationROutes);
  console.log('donationROutes loaded');

  app.use('/api/parish-societies', parishSocietyRoutes);
  console.log('parishSocietyRoutes loaded');
} catch (err) {
  console.error('Error loading route:', err);
}

app.get('/api/debug/uploads', (req, res) => {
  try {
    const paths = [uploadsPath, altUploadsPath];
    const result = {};
    
    paths.forEach((dirPath, index) => {
      if (fs.existsSync(dirPath)) {
        const files = fs.readdirSync(dirPath);
        result[`path_${index}`] = {
          path: dirPath,
          exists: true,
          files: files.length,
          fileList: files.slice(0, 10)
        };
      } else {
        result[`path_${index}`] = {
          path: dirPath,
          exists: false
        };
      }
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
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
  res.status(200).json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    dbMode: dbState.mode,
    dbNote: dbState.reason,
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptime: process.uptime(),
    uploadsPath: uploadsPath,
    altUploadsPath: altUploadsPath
  });
});

app.get('/test', (req, res) => {
  res.json({ 
    message: 'Server is working!',
    timestamp: new Date().toISOString(),
    uploadsPath: uploadsPath,
    uploadsExists: fs.existsSync(uploadsPath)
  });
});

app.options('*', cors(corsOptions));

app.use((req, res, next) => {
  console.log(`404 - Route not found: ${req.method} ${req.path}`);
  res.status(404).json({
    message: 'Route not found',
    path: req.path,
    method: req.method
  });
});

app.use((err, req, res, next) => {
  console.error('Error stack:', err.stack);
  console.error('Error message:', err.message);
  console.error('Request path:', req.path);
  console.error('Request method:', req.method);
  
  res.status(err.status || 500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });
});

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await mongoose.connection.close();
  process.exit(0);
});

const startServer = async () => {
  try {
    await connectDB();

    const seedStatus = await ensureSeedData();
    console.log('Seed check:', seedStatus);

    await scheduleCleanup();

    setInterval(scheduleCleanup, 24 * 60 * 60 * 1000);

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`MongoDB URI: ${process.env.MONGO_URI ? 'Set' : 'Not set'}`);
      console.log(`Uploads directory: ${uploadsPath}`);
      console.log(`Alternative uploads directory: ${altUploadsPath}`);

      if (fs.existsSync(uploadsPath)) {
        const files = fs.readdirSync(uploadsPath);
        console.log(`Found ${files.length} files in uploads directory`);
        if (files.length > 0) {
          console.log('Sample files:', files.slice(0, 3));
        }
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
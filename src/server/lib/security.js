import fs from 'fs';
import path from 'path';
import multer from 'multer';
import mongoose from 'mongoose';

const SAFE_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
const SAFE_IMAGE_MIMETYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
]);

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const sanitizeNoSqlValue = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeNoSqlValue);
  }

  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeNoSqlValue(val);
    }
    return clean;
  }

  return value;
};

export const sanitizeRequestMiddleware = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeNoSqlValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    const cleanQuery = sanitizeNoSqlValue(req.query);
    for (const key of Object.keys(req.query)) {
      if (!(key in cleanQuery)) {
        delete req.query[key];
      } else {
        req.query[key] = cleanQuery[key];
      }
    }
  }
  if (req.params && typeof req.params === 'object') {
    const cleanParams = sanitizeNoSqlValue(req.params);
    for (const key of Object.keys(req.params)) {
      if (!(key in cleanParams)) {
        delete req.params[key];
      } else {
        req.params[key] = cleanParams[key];
      }
    }
  }
  next();
};

export const isValidObjectId = (id) =>
  typeof id === 'string' && mongoose.Types.ObjectId.isValid(id) && /^[a-f\d]{24}$/i.test(id);

export const escapeHtml = (text) =>
  String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const pickAllowedFields = (source, allowedFields) => {
  if (!source || typeof source !== 'object') return {};
  const result = {};
  for (const field of allowedFields) {
    if (source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
};

export const createSafeImageUpload = ({
  destDir,
  filenamePrefix = '',
  maxSizeBytes = 5 * 1024 * 1024,
}) => {
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = SAFE_IMAGE_EXTENSIONS.has(ext) ? ext : '.jpg';
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${filenamePrefix}${uniqueSuffix}${safeExt}`);
    },
  });

  return multer({
    storage,
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const mime = String(file.mimetype || '').toLowerCase();
      if (SAFE_IMAGE_EXTENSIONS.has(ext) && SAFE_IMAGE_MIMETYPES.has(mime)) {
        cb(null, true);
      } else {
        cb(new Error('Only JPG, PNG, GIF, and WEBP image files are allowed'));
      }
    },
    limits: {
      fileSize: maxSizeBytes,
      files: 1,
      fields: 30,
    },
  });
};

export const resolveSafeFileInDir = (baseDir, rawPathOrName) => {
  if (!rawPathOrName) return null;
  const filename = path.basename(String(rawPathOrName).split('?')[0]);
  if (!filename || filename === '.' || filename === '..') return null;

  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, filename);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return resolvedTarget;
};

export const safeErrorPayload = (message, error) => ({
  message,
  ...(process.env.NODE_ENV === 'development' && error?.message ? { error: error.message } : {}),
});

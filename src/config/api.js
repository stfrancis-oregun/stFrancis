const rawBackendUrl = (import.meta.env.VITE_BACKEND_URL || '').trim().replace(/\/+$/, '');

export const API_BASE_URL = rawBackendUrl;

const LEGACY_BACKEND_ORIGINS = [
  "'https://distinct-stranger-production.up.railway.app",
  'https://distinct-stranger-production.up.railway.app',
  'https://stfrancis-1.onrender.com',
  'https://stfrancis-52b1.onrender.com',
];

export const apiUrl = (path) => {
  if (!path) return API_BASE_URL;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
};

export const assetUrl = (path) => {
  if (!path) return '';
  let cleaned = String(path).trim();

  // Strip stray leading quote from legacy gallery entries
  if (cleaned.startsWith("'http")) {
    cleaned = cleaned.slice(1);
  }

  for (const origin of LEGACY_BACKEND_ORIGINS) {
    if (cleaned.startsWith(origin)) {
      cleaned = cleaned.slice(origin.length) || '/';
      break;
    }
  }

  if (
    cleaned.startsWith('http://') ||
    cleaned.startsWith('https://') ||
    cleaned.startsWith('data:') ||
    cleaned.startsWith('blob:')
  ) {
    return cleaned;
  }

  if (cleaned.startsWith('/uploads')) {
    return `${API_BASE_URL}${cleaned}`;
  }

  if (cleaned.startsWith('uploads/')) {
    return `${API_BASE_URL}/${cleaned}`;
  }

  return `${API_BASE_URL}${cleaned.startsWith('/') ? '' : '/'}${cleaned}`;
};

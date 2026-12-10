import { assetUrl } from '../config/api';

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'code',
  'hr',
  'a',
  'img',
  'span',
  'div',
]);

const STRIP_WITH_CONTENT = new Set(['script', 'style', 'iframe', 'object', 'embed', 'form']);
const ALLOWED_ALIGN = new Set(['left', 'center', 'right', 'justify']);

const isSafeUrl = (value, { allowDataImage = false } = {}) => {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
};

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sanitizeNode = (node) => {
  if (node.nodeType === Node.TEXT_NODE) {
    return document.createTextNode(node.textContent || '');
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const tag = node.tagName.toLowerCase();

  if (STRIP_WITH_CONTENT.has(tag)) {
    return null;
  }

  if (!ALLOWED_TAGS.has(tag)) {
    const fragment = document.createDocumentFragment();
    Array.from(node.childNodes).forEach((child) => {
      const cleanedChild = sanitizeNode(child);
      if (cleanedChild) fragment.appendChild(cleanedChild);
    });
    return fragment;
  }

  const el = document.createElement(tag);

  // Preserve safe text-align styling from the rich-text editor
  const textAlign = node.style?.textAlign?.toLowerCase();
  if (textAlign && ALLOWED_ALIGN.has(textAlign)) {
    el.style.textAlign = textAlign;
  }

  if (tag === 'a') {
    const href = node.getAttribute('href');
    if (isSafeUrl(href)) {
      el.setAttribute('href', href.trim());
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  } else if (tag === 'img') {
    const src = node.getAttribute('src');
    if (!isSafeUrl(src, { allowDataImage: true })) {
      return null;
    }
    el.setAttribute('src', assetUrl(src.trim()));
    const alt = node.getAttribute('alt');
    if (alt) el.setAttribute('alt', alt);
  }

  Array.from(node.childNodes).forEach((child) => {
    const cleanedChild = sanitizeNode(child);
    if (cleanedChild) el.appendChild(cleanedChild);
  });

  return el;
};

export const sanitizeBlogHtml = (rawContent) => {
  if (!rawContent) return '';
  const text = String(rawContent);
  const looksLikeHtml = /<[a-z][\s\S]*>/i.test(text);

  if (!looksLikeHtml) {
    return escapeHtml(text)
      .split(/\n{2,}/)
      .map((para) => `<p>${para.replace(/\n/g, '<br />')}</p>`)
      .join('');
  }

  const doc = new DOMParser().parseFromString(text, 'text/html');
  const container = document.createElement('div');
  Array.from(doc.body.childNodes).forEach((child) => {
    const cleaned = sanitizeNode(child);
    if (cleaned) container.appendChild(cleaned);
  });
  return container.innerHTML;
};

export const stripHtmlToText = (rawContent) => {
  if (!rawContent) return '';
  const text = String(rawContent);
  if (!/<[a-z][\s\S]*>/i.test(text)) {
    return text;
  }
  const doc = new DOMParser().parseFromString(text, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
};

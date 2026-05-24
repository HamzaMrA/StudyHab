// html.js - Helpers for rich text sanitization.
import DOMPurify from 'dompurify';

const ALLOWED_TAGS = ['b', 'strong', 'i', 'em', 'u', 'p', 'br', 'ul', 'ol', 'li', 'div', 'span'];
const ALLOWED_ATTR = [];

export const sanitizeHtml = (value = '') => {
  return DOMPurify.sanitize(value, {
    ALLOWED_TAGS,
    ALLOWED_ATTR
  });
};

export const stripHtml = (value = '') => {
  const clean = sanitizeHtml(value);
  return clean.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
};

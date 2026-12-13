/*
 * Shared URL validation helpers to prevent javascript:, data:, vbscript:, and
 * protocol-relative open redirects across Markdown rendering, CMS links, and APIs.
 */

const SAFE_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:']);

export function isSafeHref(rawHref, { allowRelative = true } = {}) {
  if (typeof rawHref !== 'string') return false;
  const trimmed = rawHref.trim();
  if (!trimmed) return false;

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !/[\u0000-\u001F\u007F]/.test(trimmed);
  }

  try {
    const parsed = new URL(trimmed);
    return SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeHref(rawHref, fallback = '', options = {}) {
  if (!isSafeHref(rawHref, options)) return fallback;
  return String(rawHref).trim();
}

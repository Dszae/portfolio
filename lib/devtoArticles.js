import { isSafeHref } from './urlSafety.js';

/**
 * Fetches article bodies from the public DEV Community API so that /blog/[slug]
 * can host the full article on this domain (the canonical copy) instead of
 * redirecting to DEV Community.
 */

const DEVTO_ORIGIN = 'https://dev.to';
const REVALIDATE_SECONDS = 60 * 60;
const REQUEST_HEADERS = {
  Accept: 'application/json',
  'User-Agent': 'Mozilla/5.0 (compatible; article-fetcher/1.0)',
};

const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr', 'h2', 'h3', 'h4', 'h5', 'h6',
  'strong', 'b', 'em', 'i', 'u', 's', 'del', 'ins', 'sup', 'sub',
  'code', 'pre', 'blockquote', 'ul', 'ol', 'li',
  'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'span', 'div', 'figure', 'figcaption',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img']);
const DROP_WITH_CONTENT_TAGS = new Set(['script', 'style', 'svg', 'math', 'noscript', 'template', 'object', 'embed']);

const ALLOWED_ATTRS = {
  '*': new Set(['class', 'title']),
  a: new Set(['href', 'target', 'rel']),
  img: new Set(['src', 'alt', 'width', 'height', 'loading']),
  th: new Set(['colspan', 'rowspan']),
  td: new Set(['colspan', 'rowspan']),
};

function escapeAttr(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(val) {
  return String(val).replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function devtoPathFromUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'dev.to') return null;
    const parts = parsed.pathname.split('/').filter(Boolean);
    return parts.length === 2 ? `${parts[0]}/${parts[1]}` : null;
  } catch {
    return null;
  }
}

function youtubeWatchUrl(embedSrc) {
  const match = String(embedSrc || '').match(/youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/watch?v=${match[1]}` : null;
}

function parseAttributes(attrSource) {
  const attrs = [];
  const attrRegex = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRegex.exec(attrSource)) !== null) {
    const name = match[1].toLowerCase();
    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';
    attrs.push([name, rawVal]);
  }
  return attrs;
}

/**
 * Deterministic allowlist HTML sanitizer for DEV Community article bodies.
 * Strips executable/unknown tags, drops event handlers and inline styles,
 * converts YouTube iframes to links, and validates href/src schemes.
 */
export function sanitizeDevToHtml(html) {
  if (!html) return '';
  const input = String(html);
  const out = [];
  let i = 0;
  let skipUntilTag = null;

  while (i < input.length) {
    const lt = input.indexOf('<', i);
    if (lt === -1) {
      if (!skipUntilTag) out.push(escapeText(input.slice(i)));
      break;
    }

    if (lt > i && !skipUntilTag) {
      out.push(escapeText(input.slice(i, lt)));
    }

    if (input.startsWith('<!--', lt)) {
      const endComment = input.indexOf('-->', lt + 4);
      i = endComment === -1 ? input.length : endComment + 3;
      continue;
    }

    const gt = input.indexOf('>', lt + 1);
    if (gt === -1) {
      if (!skipUntilTag) out.push(escapeText(input.slice(lt)));
      break;
    }

    const rawTagBody = input.slice(lt + 1, gt).trim();
    i = gt + 1;

    const isClosing = rawTagBody.startsWith('/');
    const tagMatch = (isClosing ? rawTagBody.slice(1) : rawTagBody).match(/^([a-zA-Z][a-zA-Z0-9]*)\b([\s\S]*)$/);
    if (!tagMatch) continue;

    let tagName = tagMatch[1].toLowerCase();
    const rest = tagMatch[2].replace(/\/\s*$/, '');

    if (skipUntilTag) {
      if (isClosing && tagName === skipUntilTag) {
        skipUntilTag = null;
      }
      continue;
    }

    if (isClosing) {
      if (tagName === 'h1') tagName = 'h2';
      if (ALLOWED_TAGS.has(tagName) && !VOID_TAGS.has(tagName)) {
        out.push(`</${tagName}>`);
      }
      continue;
    }

    if (tagName === 'iframe') {
      const attrs = parseAttributes(rest);
      const srcPair = attrs.find(([n]) => n === 'src');
      const watch = srcPair ? youtubeWatchUrl(srcPair[1]) : null;
      if (watch) {
        out.push(`<p><a href="${escapeAttr(watch)}" target="_blank" rel="noopener noreferrer">Watch the video on YouTube</a></p>`);
      }
      skipUntilTag = 'iframe';
      continue;
    }

    if (DROP_WITH_CONTENT_TAGS.has(tagName)) {
      if (!rawTagBody.endsWith('/')) skipUntilTag = tagName;
      continue;
    }

    if (tagName === 'h1') tagName = 'h2';
    if (!ALLOWED_TAGS.has(tagName)) continue;

    const parsedAttrs = parseAttributes(rest);
    const safeAttrs = [];
    const tagAllowed = ALLOWED_ATTRS[tagName] || new Set();
    const globalAllowed = ALLOWED_ATTRS['*'];
    let hasLoading = false;

    for (const [attrName, rawValue] of parsedAttrs) {
      if (!tagAllowed.has(attrName) && !globalAllowed.has(attrName)) continue;
      let val = rawValue.trim();

      if (attrName === 'href' || attrName === 'src') {
        if (val.startsWith('/') && !val.startsWith('//')) {
          val = `${DEVTO_ORIGIN}${val}`;
        }
        if (!isSafeHref(val, { allowRelative: false })) continue;
      }

      if (attrName === 'target') {
        val = val === '_blank' ? '_blank' : '_self';
      }
      if (attrName === 'loading') hasLoading = true;
      safeAttrs.push(`${attrName}="${escapeAttr(val)}"`);
    }

    if (tagName === 'a') {
      if (!safeAttrs.some((a) => a.startsWith('rel='))) {
        safeAttrs.push('rel="noopener noreferrer"');
      }
    }
    if (tagName === 'img' && !hasLoading) {
      safeAttrs.push('loading="lazy"');
    }

    out.push(`<${tagName}${safeAttrs.length ? ` ${safeAttrs.join(' ')}` : ''}>`);
  }

  return out.join('');
}

export async function getDevToArticle(liveUrl) {
  const path = devtoPathFromUrl(liveUrl);
  if (!path) return null;
  try {
    let res;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetch(`${DEVTO_ORIGIN}/api/articles/${path}`, {
        headers: REQUEST_HEADERS,
        next: { revalidate: REVALIDATE_SECONDS },
      });
      if (res.ok || (res.status !== 429 && res.status < 500)) break;
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
    if (!res.ok) {
      console.warn(`[devto] ${path}: HTTP ${res.status}, rendering fallback body`);
      return null;
    }
    const data = await res.json();
    const html = sanitizeDevToHtml(data.body_html || '');
    if (!html.trim()) return null;
    return {
      html,
      url: isSafeHref(data.url, { allowRelative: false }) ? data.url : liveUrl,
      readingMinutes: data.reading_time_minutes || null,
      publishedAt: data.published_at || null,
      editedAt: data.edited_at || null,
    };
  } catch (err) {
    console.warn(`[devto] ${path}: ${err?.message || err}, rendering fallback body`);
    return null;
  }
}

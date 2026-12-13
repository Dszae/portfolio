import { NextResponse } from 'next/server.js';

/* Request helpers shared by the admin authentication routes. */

export const CANONICAL_ORIGIN = 'https://www.dipeshsapkota7.com.np';

const NO_STORE = { 'Cache-Control': 'no-store' };

export function json(body, status = 200, headers = {}) {
  return NextResponse.json(body, { status, headers: { ...NO_STORE, ...headers } });
}

/* Rejects requests posted from another site without trusting client-controlled X-Forwarded-Host. */
export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');

  // Require an explicit Origin or browser same-origin Fetch Metadata on state-changing requests.
  if (!origin) {
    return fetchSite === 'same-origin';
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (request.headers.get('host') || new URL(request.url).host).toLowerCase();
    if (process.env.NODE_ENV === 'production') {
      const canonicalHost = new URL(CANONICAL_ORIGIN).host.toLowerCase();
      return originHost === canonicalHost && requestHost === canonicalHost;
    }
    return originHost === requestHost;
  } catch {
    return false;
  }
}

export function clientAddress(request) {
  return request.headers.get('cf-connecting-ip') || 'unknown';
}

/*
 * Origin used in links that are emailed out. Production always uses the canonical
 * domain, so a forged Host header cannot point a reset link at another site.
 */
export function linkOrigin(request) {
  if (process.env.NODE_ENV === 'production') return CANONICAL_ORIGIN;
  return new URL(request.url).origin;
}

export function tooManyRequests(retryAfterSeconds, error = 'Too many requests') {
  return json({ error, code: 'rate_limited', retryAfterSeconds }, 429, { 'Retry-After': String(retryAfterSeconds) });
}

export async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
}

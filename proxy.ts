import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const canonicalHost = 'www.dipeshsapkota7.com.np';
  const url = request.nextUrl.clone();

  const hostname = url.hostname.toLowerCase();
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';

  if (!isLocal && (hostname !== canonicalHost || url.protocol !== 'https:')) {
    url.hostname = canonicalHost;
    url.protocol = 'https:';
    url.port = '';
    return NextResponse.redirect(url, 301);
  }

  const { pathname } = request.nextUrl;

  // Enforce centralized defense-in-depth gate on admin API routes (excluding auth endpoints).
  if (pathname.startsWith('/api/admin/') && !pathname.startsWith('/api/admin/auth')) {
    const hasSessionCookie = Boolean(request.cookies.get('admin_session')?.value);
    if (!hasSessionCookie) {
      return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 });
    }
    const method = request.method.toUpperCase();
    if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
      const origin = request.headers.get('origin');
      const fetchSite = request.headers.get('sec-fetch-site');
      if (!origin && fetchSite !== 'same-origin') {
        return NextResponse.json({ error: 'Request blocked', code: 'forbidden' }, { status: 403 });
      }
      if (origin) {
        try {
          const originHost = new URL(origin).host.toLowerCase();
          const reqHost = (request.headers.get('host') || url.host).toLowerCase();
          if (originHost !== reqHost) {
            return NextResponse.json({ error: 'Request blocked', code: 'forbidden' }, { status: 403 });
          }
        } catch {
          return NextResponse.json({ error: 'Request blocked', code: 'forbidden' }, { status: 403 });
        }
      }
    }
  }

  // Keep API and Next.js internal requests out of the markdown negotiation path.
  if (pathname.startsWith('/api/') || pathname.startsWith('/_next/')) {
    return NextResponse.next();
  }

  // Static resources and metadata files should keep their native content types.
  if (pathname.includes('.')) {
    return NextResponse.next();
  }

  const accept = request.headers.get('accept') || '';

  if (accept.includes('text/markdown')) {
    const url = request.nextUrl.clone();
    url.pathname = '/api/markdown';
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  // Canonical redirects must cover HTML, API, and static asset URLs alike.
  matcher: '/:path*',
};

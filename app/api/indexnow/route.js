import { NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/adminAuth';
import { isSameOrigin } from '@/lib/adminRequest';
import { timingSafeEqualText } from '@/lib/adminPassword';

export const dynamic = 'force-dynamic';

const INDEXNOW_KEY = '40095c3ecb1ec49491b82e6910d8a99b';
const HOST = 'www.dipeshsapkota7.com.np';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;

const CORE_URLS = [
  `https://${HOST}/`,
  `https://${HOST}/about`,
  `https://${HOST}/resume`,
  `https://${HOST}/skills`,
  `https://${HOST}/projects`,
  `https://${HOST}/blog`,
  `https://${HOST}/certificates`,
  `https://${HOST}/gallery`,
  `https://${HOST}/contact`,
  `https://${HOST}/projects/sportivo`,
  `https://${HOST}/projects/git-visualizer`,
  `https://${HOST}/projects/ioe-admission-guide`,
];

export async function POST(request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  const isSecretValid = Boolean(cronSecret && authHeader && timingSafeEqualText(authHeader, `Bearer ${cronSecret}`));
  const isSessionAuth = !isSecretValid && isSameOrigin(request) && (await isAuthenticated());

  if (!isSessionAuth && !isSecretValid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const payload = {
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList: CORE_URLS,
    };

    const endpoints = [
      'https://api.indexnow.org/indexnow',
      'https://www.bing.com/indexnow',
    ];

    const results = await Promise.allSettled(
      endpoints.map((endpoint) =>
        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
          },
          body: JSON.stringify(payload),
        }).then(async (res) => ({
          endpoint,
          status: res.status,
          statusText: res.statusText,
        }))
      )
    );

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      submittedUrls: CORE_URLS.length,
      results,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'IndexNow submission failed' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method Not Allowed' },
    { status: 405, headers: { Allow: 'POST' } }
  );
}


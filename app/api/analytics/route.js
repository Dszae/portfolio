import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { fingerprint, requireAdmin } from '@/lib/adminAuth';
import { clientAddress } from '@/lib/adminRequest';
import { takeDistributedAttempt } from '@/lib/loginRateLimit';
import { getVisitorAnalytics } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

const AnalyticsEventSchema = z.object({
  type: z.enum(['page_view', 'demo_click', 'github_click', 'resume_download']).default('page_view'),
  path: z.string().trim().min(1).max(200).default('/'),
  referrer: z.string().trim().max(500).default(''),
  screenWidth: z.coerce.number().int().min(0).max(10000).default(0),
  visitorId: z.string().trim().max(64).default(''),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const rawPeriod = searchParams.get('period') || '30d';
  const period = ['7d', '30d', '90d', 'all'].includes(rawPeriod) ? rawPeriod : '30d';

  try {
    const data = await getVisitorAnalytics(period);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('Analytics fetch error:', err);
    return NextResponse.json({ error: 'Failed to retrieve analytics' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const clientKey = await fingerprint(clientAddress(request));
    const gate = await takeDistributedAttempt('analytics', clientKey, 60, 5 * 60 * 1000);
    if (!gate.allowed) {
      return NextResponse.json(
        { error: 'Too many analytics events' },
        { status: 429, headers: { 'Retry-After': String(gate.retryAfterSeconds) } }
      );
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = AnalyticsEventSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid analytics payload' }, { status: 400 });
    }

    const { type, path, referrer, screenWidth, visitorId } = parsed.data;

    if (!path || path.startsWith('/admin') || path.startsWith('/api') || path.includes('.')) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const userAgent = request.headers.get('user-agent') || '';
    if (/bot|crawler|spider|googlebot|bingbot|yandex|duckduckbot/i.test(userAgent)) {
      return NextResponse.json({ success: true, bot: true });
    }

    let deviceType = 'Desktop';
    if (/mobile/i.test(userAgent) || (screenWidth > 0 && screenWidth < 768)) {
      deviceType = 'Mobile';
    } else if (/tablet|ipad/i.test(userAgent) || (screenWidth >= 768 && screenWidth <= 1024)) {
      deviceType = 'Tablet';
    }

    let browser = 'Other';
    if (/edg/i.test(userAgent)) browser = 'Edge';
    else if (/chrome|crios/i.test(userAgent)) browser = 'Chrome';
    else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = 'Safari';
    else if (/firefox|fxios/i.test(userAgent)) browser = 'Firefox';

    let source = 'Direct';
    if (referrer) {
      try {
        const refUrl = new URL(referrer);
        const host = refUrl.hostname.toLowerCase();
        if (host.includes('google')) source = 'Google Search';
        else if (host.includes('github')) source = 'GitHub';
        else if (host.includes('linkedin')) source = 'LinkedIn';
        else if (host.includes('twitter') || host.includes('x.com')) source = 'Twitter / X';
        else if (host.includes('instagram')) source = 'Instagram';
        else if (host.includes('facebook')) source = 'Facebook';
        else source = host.replace(/^www\./, '');
      } catch {
        source = 'External';
      }
    }

    const country = request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country') || 'Nepal';

    await supabaseAdmin.from('activity_logs').insert({
      action: type,
      entity: 'visitor_event',
      ip_address: clientKey,
      details: JSON.stringify({
        path,
        referrer: source,
        device: deviceType,
        browser,
        visitorId: visitorId || '',
        country,
      }),
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Analytics record error:', err);
    return NextResponse.json({ success: true });
  }
}

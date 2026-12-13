import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getSiteSettings, invalidateSiteSettingsCache } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';
import { isSafeHref } from '@/lib/urlSafety';

const SettingPayloadSchema = z.object({
  key: z.enum(['profile', 'seo', 'announcement', 'popup', 'social', 'navigation', 'experience_logos']),
  value: z.record(z.string().max(64), z.unknown()),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const settings = await getSiteSettings();
  return NextResponse.json({ data: settings });
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = SettingPayloadSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid settings key or payload' }, { status: 400 });
    }

    const { key } = parsed.data;
    let value = { ...parsed.data.value };

    // Validate any URL fields stored in announcement or popup settings.
    for (const urlField of ['link', 'link_url', 'image_url', 'avatar_url', 'og_image']) {
      if (typeof value[urlField] === 'string' && value[urlField].trim() !== '' && !isSafeHref(value[urlField])) {
        return NextResponse.json({ error: `Invalid URL in field: ${urlField}` }, { status: 400 });
      }
    }

    if (key === 'announcement') {
      const synchedText = String(value.text || value.message || '').trim();
      value = {
        ...value,
        text: synchedText,
        message: synchedText,
      };
    }

    const { data, error } = await supabaseAdmin
      .from('site_settings')
      .upsert(
        {
          id: key,
          value,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      console.error('Settings save error in DB:', error.message);
      return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
    }

    invalidateSiteSettingsCache();
    await revalidateResource('settings', ['/api/site-features']);

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('Settings route error:', err?.message || err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

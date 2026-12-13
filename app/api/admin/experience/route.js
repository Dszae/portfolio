import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getExperiences } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';
import { isSafeHref } from '@/lib/urlSafety';

const SafeOptionalUrl = z.string().trim().max(500).refine((v) => !v || isSafeHref(v), 'Unsafe logo URL').optional();

const ExperienceSchema = z.object({
  type: z.enum(['experience', 'education']).optional(),
  title: z.string().trim().min(1).max(200),
  organization: z.string().trim().min(1).max(200),
  location: z.string().trim().max(200).optional(),
  start_date: z.string().trim().max(50).optional(),
  end_date: z.string().trim().max(50).optional(),
  is_current: z.boolean().optional(),
  description: z.string().max(3000).optional(),
  logo: SafeOptionalUrl,
  img: SafeOptionalUrl,
  image: SafeOptionalUrl,
});

const ExperienceUpdateSchema = ExperienceSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
});

function isMissingLogoColumn(error) {
  if (!error) return false;
  const message = error.message || '';
  return (
    message.includes('column "logo"') ||
    message.includes("'logo' column") ||
    (error.code === 'PGRST204' && message.includes('logo'))
  );
}

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getExperiences();
  return NextResponse.json({ data });
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = ExperienceSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid title and organization are required' }, { status: 400 });
    }

    const { type, title, organization, location, start_date, end_date, is_current, description } = parsed.data;
    const logo = parsed.data.logo || parsed.data.img || parsed.data.image || '';

    const insertPayload = {
      type: type || 'experience',
      title,
      organization,
      location: location || '',
      start_date: start_date || '',
      end_date: end_date || '',
      is_current: Boolean(is_current),
      description: description || '',
    };
    if (logo) insertPayload.logo = logo;

    let { data, error } = await supabaseAdmin.from('experiences').insert([insertPayload]).select().single();

    if (isMissingLogoColumn(error)) {
      delete insertPayload.logo;
      const fallback = await supabaseAdmin.from('experiences').insert([insertPayload]).select().single();
      data = fallback.data;
      error = fallback.error;
    }

    if (error) {
      console.error('Experience create error:', error.message);
      return NextResponse.json({ error: 'Failed to create experience' }, { status: 500 });
    }

    if (data?.id && logo) {
      try {
        const { data: existing } = await supabaseAdmin.from('site_settings').select('value').eq('id', 'experience_logos').single();
        const map = existing?.value && typeof existing.value === 'object' ? existing.value : {};
        map[data.id] = logo;
        await supabaseAdmin.from('site_settings').upsert({ id: 'experience_logos', value: map, updated_at: new Date().toISOString() });
      } catch (saveErr) {
        console.error('Logo map save error:', saveErr);
      }
    }

    await revalidateResource('experience', [], 'create');
    return NextResponse.json({ success: true, data: { ...data, logo } });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const rawBody = await request.json();
    const parsed = ExperienceUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid experience update payload' }, { status: 400 });
    }

    const { id, type, title, organization, location, start_date, end_date, is_current, description } = parsed.data;
    const logo = parsed.data.logo || parsed.data.img || parsed.data.image || '';

    const updatePayload = {};
    if (type !== undefined) updatePayload.type = type;
    if (title !== undefined) updatePayload.title = title;
    if (organization !== undefined) updatePayload.organization = organization;
    if (location !== undefined) updatePayload.location = location;
    if (start_date !== undefined) updatePayload.start_date = start_date;
    if (end_date !== undefined) updatePayload.end_date = end_date;
    if (is_current !== undefined) updatePayload.is_current = Boolean(is_current);
    if (description !== undefined) updatePayload.description = description;
    if (typeof rawBody.logo !== 'undefined' || typeof rawBody.img !== 'undefined') {
      updatePayload.logo = logo;
    }

    let { data, error } = await supabaseAdmin.from('experiences').update(updatePayload).eq('id', id).select().single();

    if (isMissingLogoColumn(error)) {
      delete updatePayload.logo;
      const fallback = await supabaseAdmin.from('experiences').update(updatePayload).eq('id', id).select().single();
      data = fallback.data;
      error = fallback.error;
    }

    if (error) {
      console.error('Experience update error:', error.message);
      return NextResponse.json({ error: 'Failed to update experience' }, { status: 500 });
    }

    if (typeof rawBody.logo !== 'undefined' || typeof rawBody.img !== 'undefined') {
      try {
        const { data: existing } = await supabaseAdmin.from('site_settings').select('value').eq('id', 'experience_logos').single();
        const map = existing?.value && typeof existing.value === 'object' ? existing.value : {};
        if (logo) map[id] = logo;
        else delete map[id];
        await supabaseAdmin.from('site_settings').upsert({ id: 'experience_logos', value: map, updated_at: new Date().toISOString() });
      } catch (saveErr) {
        console.error('Logo map update error:', saveErr);
      }
    }

    await revalidateResource('experience', [], 'update');
    return NextResponse.json({ success: true, data: { ...data, logo } });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id || !/^\d+$/.test(id)) return NextResponse.json({ error: 'Valid numeric ID is required' }, { status: 400 });

    const { error } = await supabaseAdmin.from('experiences').delete().eq('id', id);
    if (error) {
      console.error('Experience delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete experience' }, { status: 500 });
    }

    try {
      const { data: existing } = await supabaseAdmin.from('site_settings').select('value').eq('id', 'experience_logos').single();
      if (existing?.value && typeof existing.value === 'object' && existing.value[id]) {
        const map = { ...existing.value };
        delete map[id];
        await supabaseAdmin.from('site_settings').upsert({ id: 'experience_logos', value: map, updated_at: new Date().toISOString() });
      }
    } catch {}

    await revalidateResource('experience', [], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

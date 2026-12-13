import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getCertificates } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';
import { isSafeHref } from '@/lib/urlSafety';

const CertificateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  org: z.string().trim().min(1).max(200),
  img: z.string().trim().min(1).max(500).refine((v) => isSafeHref(v), 'Unsafe image URL'),
  category: z.string().trim().max(100).optional(),
  credential_url: z.string().trim().max(500).refine((v) => !v || isSafeHref(v), 'Unsafe credential URL').nullable().optional(),
});

const CertificateUpdateSchema = CertificateSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getCertificates();
  return NextResponse.json({ data, certificates: data });
}

export async function POST(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const parsed = CertificateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid title, organization, and safe image URL are required' }, { status: 400 });
    }

    const { title, org, img, category, credential_url } = parsed.data;
    const { data, error } = await supabaseAdmin
      .from('certificates')
      .insert([{
        title,
        org,
        img,
        category: category || 'General',
        credential_url: credential_url || null,
      }])
      .select()
      .single();

    if (error) {
      console.error('Certificate create error:', error.message);
      return NextResponse.json({ error: 'Failed to create certificate' }, { status: 500 });
    }

    await revalidateResource('certificates', [], 'create');
    return NextResponse.json({ success: true, data, certificate: data });
  } catch {
    return NextResponse.json({ error: 'Failed to create certificate' }, { status: 500 });
  }
}

export async function PUT(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const parsed = CertificateUpdateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid certificate update payload' }, { status: 400 });
    }

    const { id, title, org, img, category, credential_url } = parsed.data;
    const updatePayload = {};
    if (title !== undefined) updatePayload.title = title;
    if (org !== undefined) updatePayload.org = org;
    if (img !== undefined) updatePayload.img = img;
    if (category !== undefined) updatePayload.category = category;
    if (credential_url !== undefined) updatePayload.credential_url = credential_url || null;

    const { data, error } = await supabaseAdmin
      .from('certificates')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Certificate update error:', error.message);
      return NextResponse.json({ error: 'Failed to update certificate' }, { status: 500 });
    }

    await revalidateResource('certificates', [], 'update');
    return NextResponse.json({ success: true, data, certificate: data });
  } catch {
    return NextResponse.json({ error: 'Failed to update certificate' }, { status: 500 });
  }
}

export async function DELETE(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json({ error: 'Valid numeric certificate ID is required' }, { status: 400 });
    }

    const { error } = await supabaseAdmin.from('certificates').delete().eq('id', id);
    if (error) {
      console.error('Certificate delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete certificate' }, { status: 500 });
    }

    await revalidateResource('certificates', [], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete certificate' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getGalleryImages } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';
import { isSafeHref } from '@/lib/urlSafety';

const GallerySchema = z.object({
  title: z.string().trim().min(1).max(200),
  alt: z.string().trim().max(300).optional(),
  img: z.string().trim().min(1).max(500).refine((v) => isSafeHref(v), 'Unsafe image URL'),
  category: z.string().trim().max(100).optional(),
});

const GalleryUpdateSchema = GallerySchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getGalleryImages();
  return NextResponse.json({ data, images: data });
}

export async function POST(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const parsed = GallerySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid title and safe image URL are required' }, { status: 400 });
    }

    const { title, alt, img, category } = parsed.data;
    const { data, error } = await supabaseAdmin
      .from('gallery_images')
      .insert([{
        title,
        alt: alt || title,
        img,
        category: category || 'Campus',
      }])
      .select()
      .single();

    if (error) {
      console.error('Gallery create error:', error.message);
      return NextResponse.json({ error: 'Failed to add gallery image' }, { status: 500 });
    }

    await revalidateResource('gallery', [], 'create');
    return NextResponse.json({ success: true, data, image: data });
  } catch {
    return NextResponse.json({ error: 'Failed to add gallery image' }, { status: 500 });
  }
}

export async function PUT(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const parsed = GalleryUpdateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid gallery update payload' }, { status: 400 });
    }

    const { id, title, alt, img, category } = parsed.data;
    const updatePayload = {};
    if (title !== undefined) updatePayload.title = title;
    if (alt !== undefined || title !== undefined) updatePayload.alt = alt || title;
    if (img !== undefined) updatePayload.img = img;
    if (category !== undefined) updatePayload.category = category;

    const { data, error } = await supabaseAdmin
      .from('gallery_images')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Gallery update error:', error.message);
      return NextResponse.json({ error: 'Failed to update gallery image' }, { status: 500 });
    }

    await revalidateResource('gallery', [], 'update');
    return NextResponse.json({ success: true, data, image: data });
  } catch {
    return NextResponse.json({ error: 'Failed to update gallery image' }, { status: 500 });
  }
}

export async function DELETE(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json({ error: 'Valid numeric ID is required' }, { status: 400 });
    }

    const { error } = await supabaseAdmin.from('gallery_images').delete().eq('id', id);
    if (error) {
      console.error('Gallery delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete gallery image' }, { status: 500 });
    }

    await revalidateResource('gallery', [], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete gallery image' }, { status: 500 });
  }
}

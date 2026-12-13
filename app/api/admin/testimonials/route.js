import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getTestimonials } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';
import { isSafeHref } from '@/lib/urlSafety';

const TestimonialSchema = z.object({
  client_name: z.string().trim().min(1).max(150),
  client_role: z.string().trim().max(150).optional(),
  company: z.string().trim().max(150).optional(),
  avatar: z.string().trim().max(500).refine((v) => !v || isSafeHref(v), 'Unsafe avatar URL').optional(),
  text: z.string().trim().min(1).max(3000),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  project_name: z.string().trim().max(150).optional(),
});

const TestimonialUpdateSchema = TestimonialSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getTestimonials();
  return NextResponse.json({ data });
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = TestimonialSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Client name and testimonial text are required' }, { status: 400 });
    }

    const { client_name, client_role, company, avatar, text, rating, project_name } = parsed.data;
    const { data, error } = await supabaseAdmin
      .from('testimonials')
      .insert([{
        client_name,
        client_role: client_role || '',
        company: company || '',
        avatar: avatar || '/yathartha.webp',
        text,
        rating: rating ?? 5,
        project_name: project_name || '',
      }])
      .select()
      .single();

    if (error) {
      console.error('Testimonial create error:', error.message);
      return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 });
    }

    await revalidateResource('testimonials', ['/'], 'create');
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = TestimonialUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid testimonial update payload' }, { status: 400 });
    }

    const { id, client_name, client_role, company, avatar, text, rating, project_name } = parsed.data;
    const updatePayload = {};
    if (client_name !== undefined) updatePayload.client_name = client_name;
    if (client_role !== undefined) updatePayload.client_role = client_role;
    if (company !== undefined) updatePayload.company = company;
    if (avatar !== undefined) updatePayload.avatar = avatar;
    if (text !== undefined) updatePayload.text = text;
    if (rating !== undefined) updatePayload.rating = rating;
    if (project_name !== undefined) updatePayload.project_name = project_name;

    const { data, error } = await supabaseAdmin
      .from('testimonials')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Testimonial update error:', error.message);
      return NextResponse.json({ error: 'Failed to update testimonial' }, { status: 500 });
    }

    await revalidateResource('testimonials', ['/'], 'update');
    return NextResponse.json({ success: true, data });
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

    const { error } = await supabaseAdmin.from('testimonials').delete().eq('id', id);
    if (error) {
      console.error('Testimonial delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete testimonial' }, { status: 500 });
    }

    await revalidateResource('testimonials', ['/'], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

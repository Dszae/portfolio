import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getServices } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';

const ServiceSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(3000).optional(),
  price_range: z.string().trim().max(100).optional(),
  features: z.union([z.array(z.string().max(200)).max(30), z.string().max(1000)]).optional(),
  icon: z.string().trim().max(50).optional(),
  is_active: z.boolean().optional(),
});

const ServiceUpdateSchema = ServiceSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getServices();
  return NextResponse.json({ data });
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = ServiceSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Valid service title is required' }, { status: 400 });

    const { title, description, price_range, features, icon, is_active } = parsed.data;
    const { data, error } = await supabaseAdmin
      .from('services')
      .insert([{
        title,
        description: description || '',
        price_range: price_range || '',
        features: Array.isArray(features) ? features : (typeof features === 'string' ? features.split(',').map((s) => s.trim()).filter(Boolean) : []),
        icon: icon || 'Code',
        is_active: typeof is_active === 'boolean' ? is_active : true,
      }])
      .select()
      .single();

    if (error) {
      console.error('Service create error:', error.message);
      return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
    }

    await revalidateResource('services', ['/'], 'create');
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = ServiceUpdateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid service update payload' }, { status: 400 });

    const { id, title, description, price_range, features, icon, is_active } = parsed.data;
    const updatePayload = {};
    if (title !== undefined) updatePayload.title = title;
    if (description !== undefined) updatePayload.description = description;
    if (price_range !== undefined) updatePayload.price_range = price_range;
    if (features !== undefined) {
      updatePayload.features = Array.isArray(features) ? features : (typeof features === 'string' ? features.split(',').map((s) => s.trim()).filter(Boolean) : []);
    }
    if (icon !== undefined) updatePayload.icon = icon;
    if (is_active !== undefined) updatePayload.is_active = is_active;

    const { data, error } = await supabaseAdmin
      .from('services')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Service update error:', error.message);
      return NextResponse.json({ error: 'Failed to update service' }, { status: 500 });
    }

    await revalidateResource('services', ['/'], 'update');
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

    const { error } = await supabaseAdmin.from('services').delete().eq('id', id);
    if (error) {
      console.error('Service delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
    }

    await revalidateResource('services', ['/'], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

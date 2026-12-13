import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getSkills } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';

const SkillSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(100),
  proficiency: z.coerce.number().int().min(0).max(100).optional(),
  icon: z.string().trim().max(50).optional(),
  order_index: z.coerce.number().int().min(0).max(10000).optional(),
});

const SkillUpdateSchema = SkillSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getSkills();
  return NextResponse.json({ data });
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = SkillSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid name and category are required' }, { status: 400 });
    }

    const { name, category, proficiency, icon, order_index } = parsed.data;
    const { data, error } = await supabaseAdmin
      .from('skills')
      .insert([{
        name,
        category,
        proficiency: proficiency ?? 85,
        icon: icon || 'Code',
        order_index: order_index ?? 0,
      }])
      .select()
      .single();

    if (error) {
      console.error('Skill create error:', error.message);
      return NextResponse.json({ error: 'Failed to create skill' }, { status: 500 });
    }

    await revalidateResource('skills', [], 'create');
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = SkillUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid skill update payload' }, { status: 400 });
    }

    const { id, name, category, proficiency, icon, order_index } = parsed.data;
    const updatePayload = {};
    if (name !== undefined) updatePayload.name = name;
    if (category !== undefined) updatePayload.category = category;
    if (proficiency !== undefined) updatePayload.proficiency = proficiency;
    if (icon !== undefined) updatePayload.icon = icon;
    if (order_index !== undefined) updatePayload.order_index = order_index;

    const { data, error } = await supabaseAdmin
      .from('skills')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Skill update error:', error.message);
      return NextResponse.json({ error: 'Failed to update skill' }, { status: 500 });
    }

    await revalidateResource('skills', [], 'update');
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

    const { error } = await supabaseAdmin.from('skills').delete().eq('id', id);
    if (error) {
      console.error('Skill delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete skill' }, { status: 500 });
    }

    await revalidateResource('skills', [], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

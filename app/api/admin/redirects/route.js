import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { isSafeHref } from '@/lib/urlSafety';

const RedirectSchema = z.object({
  source_path: z.string().trim().min(1).max(200),
  destination_url: z.string().trim().min(1).max(500).refine((u) => isSafeHref(u), 'Unsafe destination URL'),
  permanent: z.boolean().optional(),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { data, error } = await supabaseAdmin
      .from('redirects')
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      return NextResponse.json({
        data: [
          { id: 1, source_path: '/sports', destination_url: '/projects/sportivo', permanent: true },
          { id: 2, source_path: '/git', destination_url: '/projects/git-visualizer', permanent: true },
        ],
      });
    }
    return NextResponse.json({ data: data || [] });
  } catch {
    return NextResponse.json({
      data: [
        { id: 1, source_path: '/sports', destination_url: '/projects/sportivo', permanent: true },
        { id: 2, source_path: '/git', destination_url: '/projects/git-visualizer', permanent: true },
      ],
    });
  }
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = RedirectSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid source path and safe destination URL are required' }, { status: 400 });
    }

    const { source_path, destination_url, permanent } = parsed.data;

    const { data, error } = await supabaseAdmin
      .from('redirects')
      .insert([
        {
          source_path: source_path.startsWith('/') ? source_path : `/${source_path}`,
          destination_url,
          permanent: typeof permanent === 'boolean' ? permanent : true,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Redirect insert error:', error.message);
      return NextResponse.json({ error: 'Failed to create redirect' }, { status: 500 });
    }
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
    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json({ error: 'Valid numeric ID is required' }, { status: 400 });
    }

    const { error } = await supabaseAdmin.from('redirects').delete().eq('id', id);
    if (error) {
      console.error('Redirect delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete redirect' }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

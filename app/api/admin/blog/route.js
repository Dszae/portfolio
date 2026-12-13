import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getArticles } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';
import { isSafeHref } from '@/lib/urlSafety';

const SafeOptionalUrl = z.string().trim().max(500).refine((v) => !v || isSafeHref(v), 'Unsafe URL').optional();

const ArticleCreateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9-]+$/i, 'Invalid slug'),
  excerpt: z.string().max(1000).optional(),
  content: z.string().max(50000).optional(),
  cover_image: SafeOptionalUrl,
  category: z.string().trim().max(100).optional(),
  tags: z.union([z.array(z.string().max(50)).max(20), z.string().max(500)]).optional(),
  read_time: z.string().trim().max(50).optional(),
  status: z.enum(['published', 'draft']).optional(),
});

const ArticleUpdateSchema = ArticleCreateSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getArticles();
  return NextResponse.json({ data });
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = ArticleCreateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid article payload' }, { status: 400 });
    }

    const { title, slug, excerpt, content, cover_image, category, tags, read_time, status } = parsed.data;

    const { data, error } = await supabaseAdmin
      .from('articles')
      .insert([{
        title,
        slug,
        excerpt: excerpt || '',
        content: content || '',
        cover_image: cover_image || '/motion-design.webp',
        category: category || 'General',
        tags: Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map((s) => s.trim()).filter(Boolean) : []),
        read_time: read_time || '5 min read',
        status: status || 'published',
        published_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (error) {
      console.error('Article create error:', error.message);
      return NextResponse.json({ error: 'Failed to create article' }, { status: 500 });
    }

    await revalidateResource('blog', [`/blog/${slug}`], 'create');
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = ArticleUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid article update payload' }, { status: 400 });
    }

    const { id, title, slug, excerpt, content, cover_image, category, tags, read_time, status } = parsed.data;

    const updatePayload = {};
    if (title !== undefined) updatePayload.title = title;
    if (slug !== undefined) updatePayload.slug = slug;
    if (excerpt !== undefined) updatePayload.excerpt = excerpt;
    if (content !== undefined) updatePayload.content = content;
    if (cover_image !== undefined) updatePayload.cover_image = cover_image;
    if (category !== undefined) updatePayload.category = category;
    if (tags !== undefined) {
      updatePayload.tags = Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map((s) => s.trim()).filter(Boolean) : []);
    }
    if (read_time !== undefined) updatePayload.read_time = read_time;
    if (status !== undefined) updatePayload.status = status;

    const { data, error } = await supabaseAdmin
      .from('articles')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Article update error:', error.message);
      return NextResponse.json({ error: 'Failed to update article' }, { status: 500 });
    }

    const affectedSlug = data?.slug || slug;
    await revalidateResource('blog', affectedSlug ? [`/blog/${affectedSlug}`] : [], 'update');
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

    const { error } = await supabaseAdmin.from('articles').delete().eq('id', id);
    if (error) {
      console.error('Article delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete article' }, { status: 500 });
    }

    await revalidateResource('blog', [], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

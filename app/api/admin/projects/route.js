import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getProjects } from '@/lib/dataService';
import { revalidateResource } from '@/lib/revalidationEngine';
import { isSafeHref } from '@/lib/urlSafety';

const SafeOptionalUrl = z.string().trim().max(500).refine((v) => !v || isSafeHref(v), 'Unsafe URL').optional();

const ProjectBaseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().max(200).regex(/^[a-z0-9-]+$/i, 'Invalid slug').optional(),
  category: z.string().trim().max(50).optional(),
  category_label: z.string().trim().max(100).optional(),
  description: z.string().max(5000).optional(),
  img: SafeOptionalUrl,
  image: SafeOptionalUrl,
  tech: z.union([z.array(z.string().max(60)).max(30), z.string().max(500)]).optional(),
  live_url: SafeOptionalUrl,
  liveUrl: SafeOptionalUrl,
  github_url: SafeOptionalUrl,
  githubUrl: SafeOptionalUrl,
  video_url: SafeOptionalUrl,
  featured: z.boolean().optional(),
  status: z.enum(['published', 'draft']).optional(),
});

const ProjectUpdateSchema = ProjectBaseSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).optional(),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getProjects();
  return NextResponse.json({ data });
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = ProjectBaseSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid project payload' }, { status: 400 });
    }

    const { title, slug, category, category_label, description, img, image, tech, live_url, liveUrl, github_url, githubUrl, video_url, featured, status } = parsed.data;
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const finalImg = img || image || '/sportivo-preview.jpg';
    const finalTech = Array.isArray(tech) ? tech : (typeof tech === 'string' ? tech.split(',').map((s) => s.trim()).filter(Boolean) : []);

    const { data, error } = await supabaseAdmin
      .from('projects')
      .insert([{
        title,
        slug: finalSlug,
        category: category || 'dev',
        category_label: category_label || (category === 'dev' ? 'Development' : category === 'media' ? 'Creative Media' : 'Experiments'),
        description: description || '',
        img: finalImg,
        tech: finalTech,
        live_url: live_url || liveUrl || '',
        github_url: github_url || githubUrl || '',
        video_url: video_url || '',
        featured: Boolean(featured),
        status: status || 'published',
      }])
      .select()
      .single();

    if (error) {
      console.error('Project create error:', error.message);
      return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
    }

    await revalidateResource('projects', [`/projects/${finalSlug}`], 'create');
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = ProjectUpdateSchema.safeParse(await request.json());
    if (!parsed.success || (!parsed.data.id && !parsed.data.slug)) {
      return NextResponse.json({ error: 'Invalid project update payload' }, { status: 400 });
    }

    const { id, title, slug, category, category_label, description, img, image, tech, live_url, liveUrl, github_url, githubUrl, video_url, featured, status } = parsed.data;
    const finalTech = Array.isArray(tech) ? tech : (typeof tech === 'string' ? tech.split(',').map((s) => s.trim()).filter(Boolean) : []);

    const updatePayload = { updated_at: new Date().toISOString() };
    if (title !== undefined) updatePayload.title = title;
    if (slug !== undefined) updatePayload.slug = slug;
    if (category !== undefined) updatePayload.category = category;
    if (category_label !== undefined) updatePayload.category_label = category_label;
    if (description !== undefined) updatePayload.description = description;
    if (img || image) updatePayload.img = img || image;
    if (tech !== undefined) updatePayload.tech = finalTech;
    if (live_url !== undefined || liveUrl !== undefined) updatePayload.live_url = live_url || liveUrl || '';
    if (github_url !== undefined || githubUrl !== undefined) updatePayload.github_url = github_url || githubUrl || '';
    if (video_url !== undefined) updatePayload.video_url = video_url;
    if (featured !== undefined) updatePayload.featured = Boolean(featured);
    if (status !== undefined) updatePayload.status = status;

    let query = supabaseAdmin.from('projects').update(updatePayload);
    query = id ? query.eq('id', id) : query.eq('slug', slug);

    const { data, error } = await query.select().single();
    if (error) {
      console.error('Project update error:', error.message);
      return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
    }

    const affectedSlug = data?.slug || slug;
    await revalidateResource('projects', affectedSlug ? [`/projects/${affectedSlug}`] : [], 'update');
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
    const slug = searchParams.get('slug');
    if ((!id || !/^\d+$/.test(id)) && (!slug || !/^[a-z0-9-]+$/i.test(slug))) {
      return NextResponse.json({ error: 'Valid ID or slug is required' }, { status: 400 });
    }

    let query = supabaseAdmin.from('projects').delete();
    query = id ? query.eq('id', id) : query.eq('slug', slug);

    const { error } = await query;
    if (error) {
      console.error('Project delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
    }

    await revalidateResource('projects', slug ? [`/projects/${slug}`] : [], 'delete');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

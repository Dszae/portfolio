import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import {
  getProjects,
  getArticles,
  getSkills,
  getExperiences,
  getCertificates,
  getGalleryImages,
  getServices,
  getTestimonials,
  getSiteSettings,
  getContactMessages,
} from '@/lib/dataService';

const RowArraySchema = z.array(z.record(z.string().max(64), z.unknown())).max(500);
const BackupRestoreSchema = z.object({
  data: z.object({
    certificates: RowArraySchema.optional(),
    gallery: RowArraySchema.optional(),
    projects: RowArraySchema.optional(),
    articles: RowArraySchema.optional(),
    skills: RowArraySchema.optional(),
    experiences: RowArraySchema.optional(),
    services: RowArraySchema.optional(),
    testimonials: RowArraySchema.optional(),
    settings: z.record(z.string().regex(/^[a-z0-9_]{1,50}$/), z.record(z.string().max(64), z.unknown())).optional(),
  }),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const [
      projects,
      articles,
      skills,
      experiences,
      certificates,
      gallery,
      services,
      testimonials,
      settings,
      messages,
    ] = await Promise.all([
      getProjects(),
      getArticles(),
      getSkills(),
      getExperiences(),
      getCertificates(),
      getGalleryImages(),
      getServices(),
      getTestimonials(),
      getSiteSettings(),
      getContactMessages(),
    ]);

    try {
      await supabaseAdmin.from('activity_logs').insert({
        action: 'backup_exported',
        entity: 'admin_backup',
        details: 'Full portfolio backup downloaded',
      });
    } catch {}

    const backupPayload = {
      version: '2.0.0',
      exported_at: new Date().toISOString(),
      author: 'Dipesh Sapkota',
      data: {
        projects,
        articles,
        skills,
        experiences,
        certificates,
        gallery,
        services,
        testimonials,
        settings,
        messages,
      },
    };

    return new NextResponse(JSON.stringify(backupPayload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        'Content-Disposition': `attachment; filename="portfolio-backup-${new Date().toISOString().split('T')[0]}.json"`,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Backup export failed' }, { status: 500 });
  }
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const rawBody = await request.json();
    const parsed = BackupRestoreSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid backup format' }, { status: 400 });
    }

    const { certificates, gallery, projects, articles, skills, experiences, services, testimonials, settings } = parsed.data.data;

    let restoredCount = 0;
    const tableBatches = [
      ['certificates', certificates],
      ['gallery_images', gallery],
      ['projects', projects],
      ['articles', articles],
      ['skills', skills],
      ['experiences', experiences],
      ['services', services],
      ['testimonials', testimonials],
    ];

    for (const [table, rows] of tableBatches) {
      if (rows && rows.length > 0) {
        const { error } = await supabaseAdmin.from(table).upsert(rows, { onConflict: 'id' });
        if (error) {
          console.error(`Backup restore failed on ${table}:`, error.message);
          return NextResponse.json({ error: `Restore failed on ${table}` }, { status: 500 });
        }
        restoredCount += rows.length;
      }
    }

    if (settings) {
      for (const [key, val] of Object.entries(settings)) {
        const { error } = await supabaseAdmin.from('site_settings').upsert({ id: key, value: val }, { onConflict: 'id' });
        if (error) {
          console.error(`Backup restore failed on site_settings:${key}:`, error.message);
          return NextResponse.json({ error: 'Restore failed on site_settings' }, { status: 500 });
        }
      }
    }

    try {
      await supabaseAdmin.from('activity_logs').insert({
        action: 'backup_restored',
        entity: 'admin_backup',
        details: `Restored ${restoredCount} records`,
      });
    } catch {}

    return NextResponse.json({ success: true, restoredCount });
  } catch {
    return NextResponse.json({ error: 'Restore failed' }, { status: 500 });
  }
}

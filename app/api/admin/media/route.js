import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';

const SAFE_FILENAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,200}$/;

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { data, error } = await supabaseAdmin.storage
      .from('portfolio-media')
      .list('', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });

    if (error) {
      return NextResponse.json({ files: [] });
    }

    const files = (data || []).map((file) => {
      const { data: urlData } = supabaseAdmin.storage
        .from('portfolio-media')
        .getPublicUrl(file.name);

      return {
        name: file.name,
        id: file.id,
        size: file.metadata?.size || 0,
        mimetype: file.metadata?.mimetype || 'image/*',
        created_at: file.created_at,
        url: urlData?.publicUrl || '',
      };
    });

    return NextResponse.json({ files });
  } catch {
    return NextResponse.json({ files: [], error: 'Failed to list media' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const fileName = (searchParams.get('fileName') || '').trim();
    if (!fileName || !SAFE_FILENAME_RE.test(fileName) || fileName.includes('..')) {
      return NextResponse.json({ error: 'Valid file name is required' }, { status: 400 });
    }

    const { error } = await supabaseAdmin.storage
      .from('portfolio-media')
      .remove([fileName]);

    if (error) {
      console.error('Media delete error:', error.message);
      return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

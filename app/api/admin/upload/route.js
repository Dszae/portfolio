import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

function detectSafeFileType(buf) {
  if (!buf || buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) {
    return { contentType: 'image/png', ext: 'png' };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { contentType: 'image/jpeg', ext: 'jpg' };
  }

  // GIF: GIF87a / GIF89a
  const gifSig = buf.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return { contentType: 'image/gif', ext: 'gif' };
  }

  // WebP: RIFF....WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { contentType: 'image/webp', ext: 'webp' };
  }

  // AVIF: ....ftypavif / ftypavis
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis') {
      return { contentType: 'image/avif', ext: 'avif' };
    }
  }

  // PDF: %PDF-
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { contentType: 'application/pdf', ext: 'pdf' };
  }

  return null;
}

export async function POST(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (typeof file.size === 'number' && (file.size <= 0 || file.size > MAX_UPLOAD_BYTES)) {
      return NextResponse.json({ error: 'File size must be between 1 byte and 5 MB' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'File size must be between 1 byte and 5 MB' }, { status: 400 });
    }

    const detected = detectSafeFileType(buffer);
    if (!detected) {
      return NextResponse.json(
        { error: 'Unsupported or invalid file content. Allowed: PNG, JPEG, WebP, GIF, AVIF, PDF' },
        { status: 400 }
      );
    }

    const filename = `${Date.now()}-${crypto.randomUUID()}.${detected.ext}`;

    try {
      const { data: bucketData } = await supabaseAdmin.storage.getBucket('portfolio-media');
      if (!bucketData) {
        await supabaseAdmin.storage.createBucket('portfolio-media', { public: true });
      }
    } catch {
    }

    const { error } = await supabaseAdmin.storage
      .from('portfolio-media')
      .upload(filename, buffer, {
        contentType: detected.contentType,
        upsert: false,
      });

    if (error) {
      console.error('Upload storage error:', error.message);
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from('portfolio-media')
      .getPublicUrl(filename);

    return NextResponse.json({
      success: true,
      url: publicUrlData.publicUrl,
      filename,
      isOptimized: false,
      originalSize: buffer.length,
      optimizedSize: buffer.length,
    });
  } catch (err) {
    console.error('Upload error:', err?.message || err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

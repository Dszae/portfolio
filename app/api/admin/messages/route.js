import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getContactMessages } from '@/lib/dataService';

const UpdateMessageSchema = z.object({
  id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]),
  is_read: z.boolean().optional(),
  reply_status: z.enum(['unreplied', 'replied', 'archived']).optional(),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getContactMessages();
  return NextResponse.json({ data });
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = UpdateMessageSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid message update payload' }, { status: 400 });
    }

    const { id, is_read, reply_status } = parsed.data;
    const updates = {};
    if (typeof is_read !== 'undefined') updates.is_read = is_read;
    if (typeof reply_status !== 'undefined') updates.reply_status = reply_status;

    const { data, error } = await supabaseAdmin
      .from('contact_messages')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Message update error:', error.message);
      return NextResponse.json({ error: 'Failed to update message' }, { status: 500 });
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

    const { error } = await supabaseAdmin.from('contact_messages').delete().eq('id', id);
    if (error) {
      console.error('Message delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

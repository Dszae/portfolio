import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { getSubscribers } from '@/lib/dataService';

const AddSubscriberSchema = z.object({
  email: z.string().trim().email().max(150),
});

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const data = await getSubscribers();
  return NextResponse.json({ data });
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

    const { error } = await supabaseAdmin.from('newsletter_subscribers').delete().eq('id', id);
    if (error) {
      console.error('Subscriber delete error:', error.message);
      return NextResponse.json({ error: 'Failed to delete subscriber' }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const parsed = AddSubscriberSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('newsletter_subscribers')
      .insert([{ email: parsed.data.email.toLowerCase(), status: 'active', subscribed_at: new Date().toISOString() }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'Email already subscribed' }, { status: 409 });
      }
      console.error('Subscriber add error:', error.message);
      return NextResponse.json({ error: 'Failed to add subscriber' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

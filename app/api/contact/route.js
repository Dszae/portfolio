import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { fingerprint } from '@/lib/adminAuth';
import { takeDistributedAttempt } from '@/lib/loginRateLimit';
import { clientAddress } from '@/lib/adminRequest';
import { sendAdminMail } from '@/lib/adminMailer';

const MAX_CONTACT_REQUESTS = 5;
const CONTACT_WINDOW_MS = 10 * 60 * 1000;

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1).max(5000),
  botcheck: z.unknown().optional(),
});

export async function POST(request) {
  try {
    const clientKey = await fingerprint(clientAddress(request));
    const gate = await takeDistributedAttempt('contact_form', clientKey, MAX_CONTACT_REQUESTS, CONTACT_WINDOW_MS);
    if (!gate.allowed) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please wait before submitting again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(gate.retryAfterSeconds) },
        }
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    if (rawBody.botcheck) {
      return NextResponse.json({ success: true, message: 'Message sent successfully.' });
    }

    const parsed = ContactSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide a valid name, email address, and message.' },
        { status: 400 }
      );
    }

    const trimmedName = parsed.data.name;
    const trimmedEmail = parsed.data.email;
    const trimmedSubject = parsed.data.subject || 'Portfolio Inquiry';
    const trimmedMessage = parsed.data.message;

    const { error: dbError } = await supabaseAdmin
      .from('contact_messages')
      .insert({
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage,
        is_read: false,
        created_at: new Date().toISOString(),
      });

    if (dbError) {
      console.error('Failed to store contact message in database:', dbError.message);
    }

    try {
      if (process.env.RESEND_API_KEY && process.env.ADMIN_EMAIL) {
        await sendAdminMail({
          subject: `[Portfolio Contact] ${trimmedSubject} - ${trimmedName}`,
          text: `New contact form submission on dipeshsapkota7.com.np:\n\nName: ${trimmedName}\nEmail: ${trimmedEmail}\nSubject: ${trimmedSubject}\n\nMessage:\n${trimmedMessage}\n\nTime: ${new Date().toISOString()}`,
        });
      } else if (process.env.WEB3FORMS_ACCESS_KEY) {
        const formData = new FormData();
        formData.set('access_key', process.env.WEB3FORMS_ACCESS_KEY);
        formData.set('name', trimmedName);
        formData.set('email', trimmedEmail);
        formData.set('subject', trimmedSubject);
        formData.set('message', trimmedMessage);
        formData.set('from_name', 'Dipesh Sapkota Portfolio Contact');

        await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData,
        });
      }
    } catch (emailErr) {
      console.error('Contact email delivery error:', emailErr);
    }

    revalidatePath('/admin');

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been sent successfully.',
    });
  } catch (err) {
    console.error('Contact submit error:', err);
    return NextResponse.json({ error: 'Unable to process your message right now.' }, { status: 500 });
  }
}

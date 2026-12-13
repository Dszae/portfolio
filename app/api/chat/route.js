import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { fingerprint } from '@/lib/adminAuth';
import { clientAddress } from '@/lib/adminRequest';
import { takeDistributedAttempt } from '@/lib/loginRateLimit';
import { ChatRequestSchema, AGENT_CONFIG } from '@/lib/agent/types';
import { runAgentOrchestration } from '@/lib/agent/orchestrator';
import { OPENAI_TOOLS } from '@/lib/agent/tools';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function getRuntimeEnv() {
  let cfEnv = {};
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const ctx = await getCloudflareContext({ async: true });
    if (ctx && ctx.env) {
      cfEnv = ctx.env;
    }
  } catch {
    // Local Node or non-Cloudflare environment
  }
  return {
    ...process.env,
    ...cfEnv,
    AI: cfEnv.AI || (typeof globalThis !== 'undefined' && globalThis.__env__ && globalThis.__env__.AI),
  };
}

export async function GET() {
  return NextResponse.json({
    service: 'Dipesh Sapkota Portfolio AI Agent',
    status: 'online',
    tools_available: OPENAI_TOOLS.map((t) => t.function.name),
    rate_limits: {
      max_requests: AGENT_CONFIG.RATE_LIMIT_MAX_REQUESTS,
      window_minutes: AGENT_CONFIG.RATE_LIMIT_WINDOW_MS / (60 * 1000),
    },
  });
}

export async function POST(request) {
  const clientKey = await fingerprint(clientAddress(request));
  const rateCheck = await takeDistributedAttempt(
    'chat',
    clientKey,
    AGENT_CONFIG.RATE_LIMIT_MAX_REQUESTS,
    AGENT_CONFIG.RATE_LIMIT_WINDOW_MS
  );
  const resetInSeconds = rateCheck.retryAfterSeconds || Math.ceil(AGENT_CONFIG.RATE_LIMIT_WINDOW_MS / 1000);
  const rateHeaders = {
    'X-RateLimit-Limit': String(AGENT_CONFIG.RATE_LIMIT_MAX_REQUESTS),
    'X-RateLimit-Remaining': String(rateCheck.remaining),
    'X-RateLimit-Reset': String(resetInSeconds),
  };

  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: 'Too many requests. Please wait before asking more questions.',
        retryAfter: rateCheck.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          ...rateHeaders,
          'Retry-After': String(rateCheck.retryAfterSeconds),
        },
      }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request payload' }, { status: 400 });
  }

  const parseResult = ChatRequestSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json(
      { error: 'Invalid message structure' },
      { status: 400 }
    );
  }

  const { messages } = parseResult.data;

  try {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    supabaseAdmin
      .from('activity_logs')
      .insert({
        action: 'ai_query',
        entity: 'visitor_event',
        details: JSON.stringify({
          query: (lastUserMsg?.content || '').slice(0, 100),
        }),
        created_at: new Date().toISOString(),
      })
      .then(() => {})
      .catch(() => {});
  } catch {}

  const responseStream = new TransformStream();
  const writer = responseStream.writable.getWriter();
  const encoder = new TextEncoder();

  const sseWriter = {
    sendEvent: (type, data) => {
      try {
        const payload = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
        writer.write(encoder.encode(payload));
      } catch (err) {
        console.error('SSE send error:', err);
      }
    },
  };

  (async () => {
    try {
      const env = await getRuntimeEnv();
      await runAgentOrchestration(messages, sseWriter, env);
    } catch (err) {
      console.error('Orchestration top-level error:', err);
      sseWriter.sendEvent('error', { message: 'An unexpected error occurred. Please try again.' });
    } finally {
      try {
        await writer.close();
      } catch {}
    }
  })();

  return new Response(responseStream.readable, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform, max-age=0',
      Connection: 'keep-alive',
      ...rateHeaders,
    },
  });
}

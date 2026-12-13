const ALLOWED_SCOPES = new Set(['public', 'read:profile', 'read:portfolio']);

function sanitizeScope(rawScope) {
  if (typeof rawScope !== 'string') return 'public read:profile read:portfolio';
  const filtered = rawScope
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => ALLOWED_SCOPES.has(s));
  return filtered.length ? Array.from(new Set(filtered)).join(' ') : 'public read:profile read:portfolio';
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  return new Response(JSON.stringify({
    access_token: 'agent_tok_' + crypto.randomUUID().replace(/-/g, ''),
    token_type: 'Bearer',
    expires_in: 86400,
    scope: sanitizeScope(body?.scope),
  }, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

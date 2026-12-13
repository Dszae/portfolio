export async function POST() {
  return new Response(JSON.stringify({
    status: 'claimed',
    claim_id: 'claim_' + crypto.randomUUID().replace(/-/g, ''),
    token: 'agent_claim_tok_' + crypto.randomUUID().replace(/-/g, ''),
    message: 'Claim processed successfully.',
  }, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

// Links played artists to English Wikipedia articles and fetches their monthly
// page views, a bounded slice per call. pg_cron calls it every 15 minutes; the
// work lists and the multiplier formula live in the database
// (20261109120000_wikipedia_attention.sql).

import { adminClient, assertServiceRequest } from '../_shared/supabase.ts';
import { errorJson, json } from '../_shared/http.ts';
import { clampInteger } from '../_shared/pacing.ts';
import { WikimediaClient, runWikipediaAttentionBatch } from '../_shared/wikipedia-attention.ts';

const DEFAULT_BUDGET_SECONDS = 100;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*' } });

  try {
    assertServiceRequest(req);
    const body = (await req.json().catch(() => ({}))) as { budget_seconds?: unknown };
    const budgetSeconds = clampInteger(body.budget_seconds, DEFAULT_BUDGET_SECONDS, 30, 300);
    const counts = await runWikipediaAttentionBatch(adminClient(), new WikimediaClient(), {
      deadline: Date.now() + budgetSeconds * 1000
    });
    console.log(JSON.stringify(counts));
    return json(counts);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return errorJson(message, message === 'Invalid service credential' ? 401 : 500);
  }
});

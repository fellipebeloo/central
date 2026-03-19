import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const clientId = url.searchParams.get('clientId');
    const rows = clientId
      ? await env.DB.prepare('SELECT * FROM ads_created WHERE client_id = ? ORDER BY created_at DESC').bind(clientId).all()
      : await env.DB.prepare('SELECT * FROM ads_created ORDER BY created_at DESC').all();

    const results = (rows.results || []).map((r: Record<string, unknown>) => ({
      ...r,
      advantage_plus: r.advantage_plus === 1,
    }));

    return Response.json(results);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

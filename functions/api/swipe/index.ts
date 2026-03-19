import type { Env } from '../../lib/types';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'GET') {
    try {
      const url = new URL(request.url);
      const clientId = url.searchParams.get('clientId');
      const rows = clientId
        ? await env.DB.prepare('SELECT * FROM swipe_items WHERE client_id = ? ORDER BY created_at DESC').bind(clientId).all()
        : await env.DB.prepare('SELECT * FROM swipe_items ORDER BY created_at DESC').all();
      return Response.json(rows.results || []);
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

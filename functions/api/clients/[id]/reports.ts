import type { Env } from '../../../lib/types';

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  const clientId = params.id as string;

  if (request.method === 'GET') {
    try {
      const rows = await env.DB.prepare(
        'SELECT * FROM ai_reports WHERE client_id = ? ORDER BY created_at DESC'
      ).bind(clientId).all();
      return Response.json(rows.results || []);
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

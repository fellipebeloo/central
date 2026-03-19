import type { Env } from '../../../lib/types';

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  const clientId = params.id as string;

  if (request.method === 'GET') {
    try {
      const rows = await env.DB.prepare(
        'SELECT * FROM client_funnels WHERE client_id = ? ORDER BY stage, sort_order ASC'
      ).bind(clientId).all();
      return Response.json(rows.results || []);
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  if (request.method === 'PUT') {
    try {
      const body = await request.json() as { funnels: Array<{ id: string; stage: string; name: string; objective?: string; copy_hook?: string; cta?: string; ad_format?: string; sort_order: number }> };

      // Delete existing and re-insert
      await env.DB.prepare('DELETE FROM client_funnels WHERE client_id = ?').bind(clientId).run();

      if (body.funnels?.length) {
        const stmts = body.funnels.map((f) =>
          env.DB.prepare(`
            INSERT INTO client_funnels (id, client_id, stage, name, objective, copy_hook, cta, ad_format, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(f.id, clientId, f.stage, f.name, f.objective || null, f.copy_hook || null, f.cta || null, f.ad_format || null, f.sort_order)
        );
        await env.DB.batch(stmts);
      }

      const rows = await env.DB.prepare(
        'SELECT * FROM client_funnels WHERE client_id = ? ORDER BY stage, sort_order ASC'
      ).bind(clientId).all();
      return Response.json(rows.results || []);
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

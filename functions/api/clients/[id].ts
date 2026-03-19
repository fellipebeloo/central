import type { Env } from '../../lib/types';

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  const id = params.id as string;

  if (request.method === 'GET') {
    try {
      const client = await env.DB.prepare('SELECT * FROM clients WHERE id = ?').bind(id).first();
      if (!client) return Response.json({ error: 'Not found' }, { status: 404 });
      return Response.json(client);
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  if (request.method === 'PUT') {
    try {
      const body = await request.json() as Record<string, unknown>;
      const client = await env.DB.prepare('SELECT id FROM clients WHERE id = ?').bind(id).first();
      if (!client) return Response.json({ error: 'Not found' }, { status: 404 });

      await env.DB.prepare(`
        UPDATE clients SET
          name = COALESCE(?, name),
          niche = ?,
          icp = ?,
          objective = ?,
          ad_account_id = ?,
          monthly_budget = ?,
          notes = ?,
          updated_at = datetime('now')
        WHERE id = ?
      `).bind(
        body.name || null,
        body.niche || null,
        body.icp || null,
        body.objective || null,
        body.ad_account_id || null,
        body.monthly_budget || null,
        body.notes || null,
        id
      ).run();

      const updated = await env.DB.prepare('SELECT * FROM clients WHERE id = ?').bind(id).first();
      return Response.json(updated);
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  if (request.method === 'DELETE') {
    try {
      await env.DB.prepare('DELETE FROM clients WHERE id = ?').bind(id).run();
      return Response.json({ success: true });
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

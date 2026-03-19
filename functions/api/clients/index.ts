import type { Env } from '../../lib/types';

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method === 'GET') {
    try {
      const rows = await env.DB.prepare(
        'SELECT * FROM clients ORDER BY created_at DESC'
      ).all();
      return Response.json(rows.results || []);
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  if (request.method === 'POST') {
    try {
      const body = await request.json() as { name: string; niche?: string; icp?: string; objective?: string; ad_account_id?: string; monthly_budget?: number; notes?: string };
      if (!body.name) return Response.json({ error: 'name is required' }, { status: 400 });

      const id = crypto.randomUUID();
      await env.DB.prepare(`
        INSERT INTO clients (id, name, niche, icp, objective, ad_account_id, monthly_budget, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(id, body.name, body.niche || null, body.icp || null, body.objective || null, body.ad_account_id || null, body.monthly_budget || null, body.notes || null).run();

      const client = await env.DB.prepare('SELECT * FROM clients WHERE id = ?').bind(id).first();
      return Response.json(client, { status: 201 });
    } catch (err) {
      return Response.json({ error: String(err) }, { status: 500 });
    }
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 });
};

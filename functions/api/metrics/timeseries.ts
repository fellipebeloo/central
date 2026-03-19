import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate') || '';
    const endDate = url.searchParams.get('endDate') || '';

    const rows = await env.DB.prepare(`
      SELECT date_ref as date, COALESCE(SUM(spend), 0) as valorUsado
      FROM meta_ad_metrics
      WHERE date_ref BETWEEN ? AND ?
      GROUP BY date_ref
      ORDER BY date_ref ASC
    `).bind(startDate, endDate).all<{ date: string; valorUsado: number }>();

    return Response.json(rows.results || []);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate') || '';
    const endDate = url.searchParams.get('endDate') || '';

    const rows = await env.DB.prepare(`
      SELECT
        ad_id as adId,
        ad_name as adName,
        COALESCE(SUM(spend), 0) as valorUsado,
        COALESCE(SUM(reach), 0) as alcance,
        COALESCE(SUM(impressions), 0) as impressions,
        COALESCE(SUM(inline_link_clicks), 0) as linkClicks
      FROM meta_ad_metrics
      WHERE date_ref BETWEEN ? AND ?
      GROUP BY ad_id, ad_name
      ORDER BY valorUsado DESC
    `).bind(startDate, endDate).all<{
      adId: string; adName: string; valorUsado: number;
      alcance: number; impressions: number; linkClicks: number;
    }>();

    const data = (rows.results || []).map((r) => ({
      ...r,
      cpm: r.impressions > 0 ? (r.valorUsado / r.impressions) * 1000 : 0,
      ctr: r.impressions > 0 ? (r.linkClicks / r.impressions) * 100 : 0,
    }));

    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

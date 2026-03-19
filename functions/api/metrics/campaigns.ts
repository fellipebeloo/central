import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate') || '';
    const endDate = url.searchParams.get('endDate') || '';

    const rows = await env.DB.prepare(`
      SELECT
        campaign_id as campaignId,
        campaign_name as campaignName,
        COALESCE(SUM(spend), 0) as valorUsado,
        COALESCE(SUM(reach), 0) as alcance,
        COALESCE(SUM(impressions), 0) as impressions,
        COALESCE(SUM(inline_link_clicks), 0) as linkClicks,
        COALESCE(SUM(results), 0) as resultados
      FROM meta_ad_metrics
      WHERE date_ref BETWEEN ? AND ?
      GROUP BY campaign_id, campaign_name
      ORDER BY valorUsado DESC
    `).bind(startDate, endDate).all<{
      campaignId: string; campaignName: string; valorUsado: number;
      alcance: number; impressions: number; linkClicks: number; resultados: number;
    }>();

    const data = (rows.results || []).map((r) => ({
      ...r,
      cpm: r.impressions > 0 ? (r.valorUsado / r.impressions) * 1000 : 0,
      ctr: r.impressions > 0 ? (r.linkClicks / r.impressions) * 100 : 0,
      custoPorResultado: r.resultados > 0 ? r.valorUsado / r.resultados : 0,
    }));

    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

import type { Env } from '../../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  try {
    const clientId = params.id as string;
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate') || '';
    const endDate = url.searchParams.get('endDate') || '';

    const client = await env.DB.prepare('SELECT ad_account_id FROM clients WHERE id = ?').bind(clientId).first<{ ad_account_id?: string }>();
    if (!client) return Response.json({ error: 'Client not found' }, { status: 404 });
    if (!client.ad_account_id) return Response.json({ error: 'Cliente sem conta de anúncio vinculada' }, { status: 422 });

    const row = await env.DB.prepare(`
      SELECT
        COALESCE(SUM(spend), 0) as valorUsado,
        COALESCE(SUM(reach), 0) as alcance,
        COALESCE(SUM(impressions), 0) as impressions,
        COALESCE(SUM(inline_link_clicks), 0) as linkClicks,
        COALESCE(SUM(results), 0) as resultados
      FROM meta_ad_metrics
      WHERE account_id = ? AND date_ref BETWEEN ? AND ?
    `).bind(client.ad_account_id, startDate, endDate).first<{
      valorUsado: number; alcance: number; impressions: number; linkClicks: number; resultados: number;
    }>();

    if (!row) return Response.json({ valorUsado: 0, alcance: 0, ctr: 0, cpm: 0, frequencia: 0, resultados: 0, custoPorResultado: 0 });

    const ctr = row.impressions > 0 ? (row.linkClicks / row.impressions) * 100 : 0;
    const cpm = row.impressions > 0 ? (row.valorUsado / row.impressions) * 1000 : 0;
    const frequencia = row.alcance > 0 ? row.impressions / row.alcance : 0;
    const custoPorResultado = row.resultados > 0 ? row.valorUsado / row.resultados : 0;

    return Response.json({ valorUsado: row.valorUsado, alcance: row.alcance, ctr, cpm, frequencia, resultados: row.resultados, custoPorResultado });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

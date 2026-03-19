import type { Env } from '../../lib/types';
import { generateReport } from '../../lib/claude-api';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const { clientId, startDate, endDate } = await request.json() as { clientId: string; startDate: string; endDate: string };

    const client = await env.DB.prepare('SELECT * FROM clients WHERE id = ?').bind(clientId).first<{ id: string; name: string; niche?: string; icp?: string; objective?: string; ad_account_id?: string }>();
    if (!client) return Response.json({ error: 'Client not found' }, { status: 404 });

    // Get metrics snapshot
    const metricsRow = client.ad_account_id
      ? await env.DB.prepare(`
          SELECT
            COALESCE(SUM(spend), 0) as spend,
            COALESCE(SUM(reach), 0) as reach,
            COALESCE(SUM(impressions), 0) as impressions,
            COALESCE(SUM(inline_link_clicks), 0) as linkClicks,
            COALESCE(SUM(results), 0) as results
          FROM meta_ad_metrics
          WHERE account_id = ? AND date_ref BETWEEN ? AND ?
        `).bind(client.ad_account_id, startDate, endDate).first<{ spend: number; reach: number; impressions: number; linkClicks: number; results: number }>()
      : null;

    const campaigns = client.ad_account_id
      ? (await env.DB.prepare(`
          SELECT campaign_name, SUM(spend) as spend, SUM(results) as results
          FROM meta_ad_metrics
          WHERE account_id = ? AND date_ref BETWEEN ? AND ?
          GROUP BY campaign_name
          ORDER BY spend DESC LIMIT 5
        `).bind(client.ad_account_id, startDate, endDate).all()).results || []
      : [];

    const metrics = {
      spend: metricsRow?.spend || 0,
      reach: metricsRow?.reach || 0,
      impressions: metricsRow?.impressions || 0,
      ctr: metricsRow && metricsRow.impressions > 0 ? (metricsRow.linkClicks / metricsRow.impressions) * 100 : 0,
      cpm: metricsRow && metricsRow.impressions > 0 ? (metricsRow.spend / metricsRow.impressions) * 1000 : 0,
      frequency: metricsRow && metricsRow.reach > 0 ? metricsRow.impressions / metricsRow.reach : 0,
      results: metricsRow?.results || 0,
      costPerResult: metricsRow && metricsRow.results > 0 ? metricsRow.spend / metricsRow.results : 0,
      campaigns,
    };

    const analysis = await generateReport(env, client, metrics, { start: startDate, end: endDate });

    const id = crypto.randomUUID();
    await env.DB.prepare(`
      INSERT INTO ai_reports (id, client_id, period_start, period_end, metrics_snapshot, analysis, status)
      VALUES (?, ?, ?, ?, ?, ?, 'ready')
    `).bind(id, clientId, startDate, endDate, JSON.stringify(metrics), analysis).run();

    const report = await env.DB.prepare('SELECT * FROM ai_reports WHERE id = ?').bind(id).first();
    return Response.json(report, { status: 201 });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

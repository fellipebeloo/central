import type { Env } from '../../lib/types';
import { fetchMetaInsights, parseInsightRow, fetchAccountInfo, fetchMonthlySpend } from '../../lib/meta-api';
import { getDefaultDateRange } from '../../lib/date-utils';

const TAX_RATE = 0.1215;
const TAX_START = '2026-01-01';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const auth = request.headers.get('Authorization') || '';
    if (auth !== `Bearer ${env.SYNC_SECRET}`) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    let startDate = url.searchParams.get('startDate') || '';
    let endDate = url.searchParams.get('endDate') || '';

    if (!startDate || !endDate) {
      const range = getDefaultDateRange();
      startDate = range.startDate;
      endDate = range.endDate;
    }

    // Sync insights
    const rows = await fetchMetaInsights(env, startDate, endDate);
    const parsed = rows.map((r) => parseInsightRow(r, env.META_AD_ACCOUNT_ID));

    const CHUNK = 100;
    for (let i = 0; i < parsed.length; i += CHUNK) {
      const chunk = parsed.slice(i, i + CHUNK);
      const stmts = chunk.map((r) => env.DB.prepare(`
        INSERT INTO meta_ad_metrics (ad_id, date_ref, ad_name, adset_id, adset_name, campaign_id, campaign_name, account_id, spend, impressions, cpm, clicks, ctr, reach, frequency, results, cost_per_result, inline_link_clicks, inline_link_click_ctr, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(ad_id, date_ref) DO UPDATE SET
          spend = excluded.spend, impressions = excluded.impressions, cpm = excluded.cpm,
          clicks = excluded.clicks, ctr = excluded.ctr, reach = excluded.reach,
          frequency = excluded.frequency, results = excluded.results,
          cost_per_result = excluded.cost_per_result,
          inline_link_clicks = excluded.inline_link_clicks,
          inline_link_click_ctr = excluded.inline_link_click_ctr,
          updated_at = datetime('now')
      `).bind(r.ad_id, r.date_ref, r.ad_name, r.adset_id, r.adset_name, r.campaign_id, r.campaign_name, r.account_id, r.spend, r.impressions, r.cpm, r.clicks, r.ctr, r.reach, r.frequency, r.results, r.cost_per_result, r.inline_link_clicks, r.inline_link_click_ctr));
      await env.DB.batch(stmts);
    }

    // Sync account
    const account = await fetchAccountInfo(env);
    await env.DB.prepare(`
      INSERT INTO meta_account (account_id, name, currency, timezone, updated_at)
      VALUES (?, ?, ?, ?, datetime('now'))
      ON CONFLICT(account_id) DO UPDATE SET name = excluded.name, currency = excluded.currency, timezone = excluded.timezone, updated_at = datetime('now')
    `).bind(account.account_id, account.name, account.currency, account.timezone_name).run();

    // Sync financeiro
    const monthlySpend = await fetchMonthlySpend(env);
    const finStmts = monthlySpend.map((m) => {
      const hasTax = m.date_start >= TAX_START;
      const spend = parseFloat(m.spend);
      const total = hasTax ? spend / (1 - TAX_RATE) : spend;
      const tax = total - spend;
      return env.DB.prepare(`
        INSERT INTO meta_financeiro (month_start, spend, tax, total, updated_at)
        VALUES (?, ?, ?, ?, datetime('now'))
        ON CONFLICT(month_start) DO UPDATE SET spend = excluded.spend, tax = excluded.tax, total = excluded.total, updated_at = datetime('now')
      `).bind(m.date_start, spend, tax, total);
    });
    if (finStmts.length) await env.DB.batch(finStmts);

    return Response.json({ success: true, synced: parsed.length, dateRange: { startDate, endDate } });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

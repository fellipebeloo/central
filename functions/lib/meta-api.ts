import type { Env } from './types';

const BASE = 'https://graph.facebook.com/v21.0';

export interface MetaInsightRow {
  ad_id: string;
  ad_name: string;
  adset_id: string;
  adset_name: string;
  campaign_id: string;
  campaign_name: string;
  spend: string;
  impressions: string;
  cpm: string;
  clicks: string;
  ctr: string;
  reach: string;
  frequency: string;
  actions?: Array<{ action_type: string; value: string }>;
  cost_per_action_type?: Array<{ action_type: string; value: string }>;
  inline_link_clicks: string;
  inline_link_click_ctr: string;
  date_start: string;
}

function extractResults(actions?: Array<{ action_type: string; value: string }>): number {
  if (!actions) return 0;
  const priority = ['lead', 'onsite_conversion.lead_grouped', 'omni_purchase'];
  for (const type of priority) {
    const found = actions.find((a) => a.action_type === type);
    if (found) return parseInt(found.value, 10);
  }
  return 0;
}

function extractCostPerResult(
  costArr?: Array<{ action_type: string; value: string }>
): number {
  if (!costArr) return 0;
  const priority = ['lead', 'onsite_conversion.lead_grouped', 'omni_purchase'];
  for (const type of priority) {
    const found = costArr.find((a) => a.action_type === type);
    if (found) return parseFloat(found.value);
  }
  return 0;
}

export async function fetchMetaInsights(
  env: Env,
  startDate: string,
  endDate: string,
  adAccountId?: string
): Promise<MetaInsightRow[]> {
  const accountId = adAccountId || env.META_AD_ACCOUNT_ID;
  const fields = [
    'ad_id', 'ad_name', 'adset_id', 'adset_name', 'campaign_id', 'campaign_name',
    'spend', 'impressions', 'cpm', 'clicks', 'ctr', 'reach', 'frequency',
    'actions', 'cost_per_action_type', 'inline_link_clicks', 'inline_link_click_ctr',
  ].join(',');

  let url: string | null = `${BASE}/${accountId}/insights?level=ad&time_increment=1&fields=${fields}&time_range=${encodeURIComponent(JSON.stringify({ since: startDate, until: endDate }))}&limit=500&access_token=${env.META_ACCESS_TOKEN}`;

  const rows: MetaInsightRow[] = [];

  while (url) {
    const res = await fetch(url);
    const json = await res.json() as { data: MetaInsightRow[]; paging?: { next?: string } };
    rows.push(...(json.data || []));
    url = json.paging?.next || null;
  }

  return rows;
}

export function parseInsightRow(row: MetaInsightRow, accountId: string) {
  return {
    ad_id: row.ad_id,
    date_ref: row.date_start,
    ad_name: row.ad_name,
    adset_id: row.adset_id,
    adset_name: row.adset_name,
    campaign_id: row.campaign_id,
    campaign_name: row.campaign_name,
    account_id: accountId,
    spend: parseFloat(row.spend || '0'),
    impressions: parseInt(row.impressions || '0', 10),
    cpm: parseFloat(row.cpm || '0'),
    clicks: parseInt(row.clicks || '0', 10),
    ctr: parseFloat(row.ctr || '0'),
    reach: parseInt(row.reach || '0', 10),
    frequency: parseFloat(row.frequency || '0'),
    results: extractResults(row.actions),
    cost_per_result: extractCostPerResult(row.cost_per_action_type),
    inline_link_clicks: parseInt(row.inline_link_clicks || '0', 10),
    inline_link_click_ctr: parseFloat(row.inline_link_click_ctr || '0'),
  };
}

export async function fetchAccountInfo(env: Env) {
  const url = `${BASE}/${env.META_AD_ACCOUNT_ID}?fields=name,currency,timezone_name,account_id&access_token=${env.META_ACCESS_TOKEN}`;
  const res = await fetch(url);
  return res.json() as Promise<{ name: string; currency: string; timezone_name: string; account_id: string }>;
}

export async function fetchMonthlySpend(env: Env) {
  const since = '2025-01-01';
  const until = new Date().toISOString().slice(0, 10);
  const url = `${BASE}/${env.META_AD_ACCOUNT_ID}/insights?level=account&time_increment=monthly&fields=spend,date_start&time_range=${encodeURIComponent(JSON.stringify({ since, until }))}&access_token=${env.META_ACCESS_TOKEN}`;
  const res = await fetch(url);
  const json = await res.json() as { data: Array<{ spend: string; date_start: string }> };
  return json.data || [];
}

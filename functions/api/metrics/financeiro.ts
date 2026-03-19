import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const account = await env.DB.prepare(
      'SELECT account_id, name, currency, timezone, updated_at FROM meta_account LIMIT 1'
    ).first<{ account_id: string; name: string; currency: string; timezone: string; updated_at: string }>();

    const rows = await env.DB.prepare(
      'SELECT month_start as monthStart, spend, tax, total FROM meta_financeiro ORDER BY month_start DESC'
    ).all<{ monthStart: string; spend: number; tax: number; total: number }>();

    return Response.json({
      account: account ? { name: account.name, accountId: account.account_id, currency: account.currency, timezone: account.timezone } : null,
      months: rows.results || [],
      updatedAt: account?.updated_at || '',
    });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

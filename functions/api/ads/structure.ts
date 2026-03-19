import type { Env } from '../../lib/types';

const BASE = 'https://graph.facebook.com/v21.0';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const clientId = url.searchParams.get('clientId');
    if (!clientId) return Response.json({ error: 'clientId required' }, { status: 400 });

    const client = await env.DB.prepare('SELECT ad_account_id FROM clients WHERE id = ?').bind(clientId).first<{ ad_account_id?: string }>();
    if (!client?.ad_account_id) return Response.json({ error: 'Client has no ad account' }, { status: 422 });

    const accountId = client.ad_account_id;
    const token = env.META_ACCESS_TOKEN;

    const campaignsRes = await fetch(`${BASE}/${accountId}/campaigns?fields=id,name&status=['ACTIVE']&limit=50&access_token=${token}`);
    const campaigns = await campaignsRes.json() as { data: Array<{ id: string; name: string }> };

    const result = await Promise.all(
      (campaigns.data || []).map(async (campaign) => {
        const adsetsRes = await fetch(`${BASE}/${campaign.id}/adsets?fields=id,name&status=['ACTIVE']&limit=50&access_token=${token}`);
        const adsets = await adsetsRes.json() as { data: Array<{ id: string; name: string }> };
        return { id: campaign.id, name: campaign.name, adsets: adsets.data || [] };
      })
    );

    return Response.json(result);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

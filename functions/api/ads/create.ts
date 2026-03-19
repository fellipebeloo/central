import type { Env } from '../../lib/types';

const BASE = 'https://graph.facebook.com/v21.0';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const { clientId, adsetId, assetId, assetType, headline, body, status, advantagePlus } =
      await request.json() as { clientId: string; adsetId: string; assetId: string; assetType: string; headline: string; body: string; status: string; advantagePlus: boolean };

    const client = await env.DB.prepare('SELECT ad_account_id FROM clients WHERE id = ?').bind(clientId).first<{ ad_account_id?: string }>();
    if (!client?.ad_account_id) return Response.json({ error: 'Client has no ad account' }, { status: 422 });

    const accountId = client.ad_account_id;
    const token = env.META_ACCESS_TOKEN;

    const creativePayload: Record<string, unknown> = {
      name: `Creative – ${headline.slice(0, 30)}`,
      title: headline,
      body,
      ...(assetType === 'video'
        ? { video_data: { video_id: assetId, title: headline, message: body } }
        : { image_hash: assetId }),
      ...(advantagePlus ? { is_dsa_eligible: true } : {}),
    };

    const creativeRes = await fetch(`${BASE}/${accountId}/adcreatives`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(creativePayload),
    });
    const { id: creativeId } = await creativeRes.json() as { id: string };

    const adRes = await fetch(`${BASE}/${accountId}/ads`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: headline.slice(0, 50), adset_id: adsetId, creative: { creative_id: creativeId }, status }),
    });
    const { id: adId } = await adRes.json() as { id: string };

    await env.DB.prepare(`
      INSERT INTO ads_created (id, client_id, campaign_id, adset_id, headline, body, asset_type, meta_asset_id, status, advantage_plus)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(adId, clientId, '', adsetId, headline, body, assetType, assetId, status, advantagePlus ? 1 : 0).run();

    return Response.json({ adId, status });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

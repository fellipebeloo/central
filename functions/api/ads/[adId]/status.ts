import type { Env } from '../../../lib/types';

const BASE = 'https://graph.facebook.com/v21.0';

export const onRequestPatch: PagesFunction<Env> = async ({ params, request, env }) => {
  try {
    const adId = params.adId as string;
    const { status, accountId } = await request.json() as { status: 'ACTIVE' | 'PAUSED'; accountId: string };

    await fetch(`${BASE}/${adId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });

    await env.DB.prepare('UPDATE ads_created SET status = ? WHERE id = ?').bind(status, adId).run();

    return Response.json({ adId, status, accountId });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

import type { Env } from '../../lib/types';
import { generateAdCopy } from '../../lib/claude-api';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const { clientId, assetType, context } = await request.json() as { clientId: string; assetType: string; context?: string };

    const client = await env.DB.prepare('SELECT * FROM clients WHERE id = ?').bind(clientId).first<{ name: string; niche?: string; icp?: string; objective?: string }>();
    if (!client) return Response.json({ error: 'Client not found' }, { status: 404 });

    const options = await generateAdCopy(env, client, assetType, context);
    return Response.json({ options });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

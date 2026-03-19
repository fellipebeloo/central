import type { Env } from '../../lib/types';
import { extractFromUrl } from '../../lib/transcription';
import { generateCreativeSuggestions } from '../../lib/claude-api';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const { url, clientId } = await request.json() as { url: string; clientId: string };
    if (!url) return Response.json({ error: 'url is required' }, { status: 400 });

    const client = await env.DB.prepare('SELECT * FROM clients WHERE id = ?').bind(clientId).first<{ name: string; niche?: string; icp?: string; objective?: string }>();
    if (clientId && !client) return Response.json({ error: 'Client not found' }, { status: 404 });

    const platform = url.includes('instagram.com') ? 'instagram' : 'meta_library';

    // If meta library, try to extract text from URL query params
    let transcription = '';
    let thumbnailUrl: string | null = null;

    if (platform === 'instagram') {
      const extracted = await extractFromUrl(env, url);
      transcription = extracted.transcription;
      thumbnailUrl = extracted.thumbnailUrl;
    } else {
      // Meta Library — extract ad_creative_body from URL or prompt manual
      transcription = '';
    }

    let suggestions: unknown[] = [];
    if (client && (transcription || platform === 'meta_library')) {
      try {
        suggestions = await generateCreativeSuggestions(env, client, transcription || 'Anúncio da Meta Ads Library');
      } catch {
        suggestions = [];
      }
    }

    const id = crypto.randomUUID();
    await env.DB.prepare(`
      INSERT INTO swipe_items (id, client_id, source_url, platform, transcription, ai_suggestions, thumbnail_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(id, clientId || null, url, platform, transcription || null, JSON.stringify(suggestions), thumbnailUrl).run();

    const item = await env.DB.prepare('SELECT * FROM swipe_items WHERE id = ?').bind(id).first();
    return Response.json(item, { status: 201 });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

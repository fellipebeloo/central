import type { Env } from './types';

export async function extractFromUrl(
  env: Env,
  url: string
): Promise<{ transcription: string; thumbnailUrl: string | null }> {
  const isInstagram = url.includes('instagram.com');

  if (isInstagram && env.APIFY_TOKEN) {
    try {
      const runRes = await fetch('https://api.apify.com/v2/acts/apify~instagram-reel-scraper/runs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.APIFY_TOKEN}`,
        },
        body: JSON.stringify({ directUrls: [url], resultsLimit: 1 }),
      });
      const run = await runRes.json() as { data: { id: string } };

      // Poll for result
      for (let i = 0; i < 30; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        const statusRes = await fetch(
          `https://api.apify.com/v2/acts/apify~instagram-reel-scraper/runs/${run.data.id}`,
          { headers: { Authorization: `Bearer ${env.APIFY_TOKEN}` } }
        );
        const status = await statusRes.json() as { data: { status: string } };
        if (status.data.status === 'SUCCEEDED') {
          const datasetRes = await fetch(
            `https://api.apify.com/v2/acts/apify~instagram-reel-scraper/runs/${run.data.id}/dataset/items`,
            { headers: { Authorization: `Bearer ${env.APIFY_TOKEN}` } }
          );
          const items = await datasetRes.json() as Array<{ caption?: string; thumbnailUrl?: string }>;
          if (items[0]) {
            return {
              transcription: items[0].caption || 'Sem transcrição disponível',
              thumbnailUrl: items[0].thumbnailUrl || null,
            };
          }
        }
      }
    } catch {
      // Fall through to manual
    }
  }

  // Fallback: return empty for manual input
  return { transcription: '', thumbnailUrl: null };
}

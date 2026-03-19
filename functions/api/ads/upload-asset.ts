import type { Env } from '../../lib/types';

const BASE = 'https://graph.facebook.com/v21.0';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const assetType = formData.get('assetType') as 'video' | 'image';
    const accountId = formData.get('accountId') as string;

    if (!file) return Response.json({ error: 'file is required' }, { status: 400 });

    if (assetType === 'video') {
      const initRes = await fetch(`${BASE}/${accountId}/advideos`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ upload_phase: 'start', file_size: file.size }),
      });
      const init = await initRes.json() as { upload_session_id: string; video_id: string };

      const buffer = await file.arrayBuffer();
      await fetch(`https://rupload.facebook.com/ads-video/${init.video_id}`, {
        method: 'POST',
        headers: { Authorization: `OAuth ${env.META_ACCESS_TOKEN}`, offset: '0', file_size: String(file.size) },
        body: buffer,
      });

      await fetch(`${BASE}/${accountId}/advideos`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ upload_phase: 'finish', upload_session_id: init.upload_session_id }),
      });

      return Response.json({ assetId: init.video_id, assetType: 'video' });
    }

    if (assetType === 'image') {
      const buffer = await file.arrayBuffer();
      const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
      const res = await fetch(`${BASE}/${accountId}/adimages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ [file.name]: base64 }),
      });
      const data = await res.json() as { images: Record<string, { hash: string }> };
      const imageHash = Object.values(data.images)[0].hash;
      return Response.json({ assetId: imageHash, assetType: 'image' });
    }

    return Response.json({ error: 'Invalid assetType' }, { status: 400 });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

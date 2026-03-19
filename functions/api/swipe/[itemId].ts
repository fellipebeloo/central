import type { Env } from '../../lib/types';

export const onRequestDelete: PagesFunction<Env> = async ({ env, params }) => {
  try {
    const itemId = params.itemId as string;
    await env.DB.prepare('DELETE FROM swipe_items WHERE id = ?').bind(itemId).run();
    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

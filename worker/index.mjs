import { handleAdmin } from './admin.mjs';

const jsonHeaders = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (url.pathname.startsWith('/api/admin/')) return handleAdmin(request, env);
    if (request.method !== 'GET') return new Response(null, { status: 405, headers: { allow: 'GET' } });
    if (url.pathname !== '/api/products') return Response.json({ error: 'Não encontrado.' }, { status: 404, headers: jsonHeaders });
    if (!env.DB) return Response.json({ error: 'Catálogo indisponível.' }, { status: 503, headers: jsonHeaders });
    try {
      const result = await env.DB.prepare(
        'SELECT id, name, category_id, short_description, price_cents FROM public_products ORDER BY name'
      ).all();
      return Response.json({ products: result.results }, { headers: jsonHeaders });
    } catch {
      return Response.json({ error: 'Catálogo indisponível.' }, { status: 503, headers: jsonHeaders });
    }
  },
};

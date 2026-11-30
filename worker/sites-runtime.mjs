// ASSETS is injected by scripts/build-sites-worker.mjs. Values are public assets only.
const types = {html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', webp:'image/webp', jpg:'image/jpeg', png:'image/png', svg:'image/svg+xml', stl:'model/stl', txt:'text/plain; charset=utf-8', xml:'application/xml; charset=utf-8'};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/checkout-config') {
      if (request.method !== 'GET') return new Response(null, {status: 405, headers: {allow: 'GET'}});
      if (typeof env.PIX_KEY !== 'string' || !env.PIX_KEY.trim() || typeof env.STORE_WHATSAPP !== 'string' || !/^\d{10,15}$/.test(env.STORE_WHATSAPP)) return Response.json({error:'Pagamento indisponível'}, {status:503, headers:{'cache-control':'no-store'}});
      // This endpoint intentionally publishes the key and contact to buyers.
      return Response.json({pixKey:env.PIX_KEY, whatsapp:env.STORE_WHATSAPP}, {headers:{'cache-control':'no-store', 'x-content-type-options':'nosniff'}});
    }
    if (url.pathname.startsWith('/api/')) return new Response(null, {status:404});
    if (!['GET','HEAD'].includes(request.method)) return new Response(null, {status:405, headers:{allow:'GET, HEAD'}});
    const key = url.pathname === '/' ? '/index.html' : url.pathname;
    if (!Object.hasOwn(ASSETS, key)) return new Response('Não encontrado', {status:404});
    const ext = key.split('.').pop().toLowerCase();
    const bytes = Uint8Array.from(atob(ASSETS[key]), ch => ch.charCodeAt(0));
    return new Response(request.method === 'HEAD' ? null : bytes, {headers:{'content-type':types[ext] || 'application/octet-stream', 'x-content-type-options':'nosniff', 'cache-control':key.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300'}});
  }
};

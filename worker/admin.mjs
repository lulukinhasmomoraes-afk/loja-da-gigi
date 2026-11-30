import { calculateProductionPrice } from '../src/pricing.mjs';

const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const json = (body, status = 200) => Response.json(body, { status, headers });
const textField = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

async function readBody(request) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > 16000) { await reader.cancel(); throw new RangeError('Dados muito grandes.'); }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

// These identity headers are trusted only when the Site dispatch layer supplies
// them. Never set TRUST_SITES_IDENTITY on a directly reachable Worker.
export async function handleAdmin(request, env) {
  if (env.TRUST_SITES_IDENTITY !== 'true' || !env.ADMIN_USER_ID) {
    return json({ error: 'Administração ainda não configurada.' }, 503);
  }
  if (request.headers.get('oai-authenticated-user-id') !== env.ADMIN_USER_ID) {
    return json({ error: 'Acesso negado.' }, 403);
  }
  if (!env.DB) return json({ error: 'Banco indisponível.' }, 503);
  const url = new URL(request.url);
  if (url.pathname !== '/api/admin/products') return json({ error: 'Não encontrado.' }, 404);

  if (request.method === 'GET') {
    try {
      const result = await env.DB.prepare('SELECT id, name, category_id, published, archived FROM products ORDER BY created_at DESC LIMIT 200').all();
      return json({ products: result.results });
    } catch {
      return json({ error: 'Não foi possível carregar os produtos.' }, 503);
    }
  }
  if (request.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);
  if (request.headers.get('origin') !== url.origin ||
      !(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) {
    return json({ error: 'Requisição inválida.' }, 403);
  }
  let data;
  try {
    const raw = await readBody(request);
    data = JSON.parse(raw);
  } catch (error) {
    return json({ error: 'Dados inválidos.' }, error instanceof RangeError ? 413 : 400);
  }
  if (!data || typeof data !== 'object' || !textField(data.name, 120) ||
      !textField(data.categoryId, 40) || !data.estimate ||
      !Array.isArray(data.estimate.filaments) || data.estimate.filaments.length < 1 ||
      data.estimate.filaments.length > 4 ||
      !['estimate', 'confirmed'].includes(data.estimate.dataQuality)) {
    return json({ error: 'Confira nome, categoria e dados de produção.' }, 400);
  }
  const estimate = data.estimate;
  if (!Number.isSafeInteger(estimate.seconds) || estimate.seconds <= 0 ||
      estimate.filaments.some(item => !item || !textField(item.material, 60) || !textField(item.color, 40) ||
        ![item.partMilligrams, item.supportMilligrams, item.purgeMilligrams, item.centsPerKg]
          .every(value => Number.isSafeInteger(value) && value >= 0)) ||
      !estimate.filaments.some(item => item.partMilligrams > 0)) {
    return json({ error: 'Confira os materiais e o tempo de impressão.' }, 400);
  }
  let result;
  try {
    result = calculateProductionPrice({ ...estimate,
      filaments: estimate.filaments.map(item => ({
        milligrams: item.partMilligrams + item.supportMilligrams + item.purgeMilligrams,
        centsPerKg: item.centsPerKg,
      })) });
  } catch {
    return json({ error: 'Confira custos, quantidades e percentuais.' }, 400);
  }
  const id = crypto.randomUUID();
  try {
    const statements = [
      env.DB.prepare('INSERT INTO products (id, name, category_id) VALUES (?, ?, ?)').bind(id, data.name.trim(), data.categoryId.trim()),
      env.DB.prepare('INSERT INTO product_validation (product_id) VALUES (?)').bind(id),
      env.DB.prepare(`INSERT INTO production_estimates (
        product_id, seconds, units, accessories_cents, labor_cents, other_cents, data_quality,
        power_watts, energy_cents_per_kwh, maintenance_cents_per_hour, failure_bps, packaging_cents,
        margin_bps, fees_bps, estimated_cost_cents, suggested_price_cents
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
        id, estimate.seconds, estimate.units, estimate.accessoriesCents, estimate.laborCents,
        estimate.otherCents, estimate.dataQuality, estimate.powerWatts, estimate.energyCentsPerKwh,
        estimate.maintenanceCentsPerHour, estimate.failureBps, estimate.packagingCents,
        estimate.marginBps, estimate.feesBps, result.totalCents, result.recommendedPriceCents),
      ...estimate.filaments.map(item => env.DB.prepare(`INSERT INTO estimate_filaments (
        id, product_id, material, color, cents_per_kg, part_milligrams, support_milligrams, purge_milligrams
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(crypto.randomUUID(), id, item.material.trim(), item.color.trim(),
        item.centsPerKg, item.partMilligrams, item.supportMilligrams, item.purgeMilligrams)),
    ];
    await env.DB.batch(statements);
    return json({ id, status: 'draft', calculation: result }, 201);
  } catch {
    return json({ error: 'Não foi possível salvar. Confira a categoria e tente novamente.' }, 400);
  }
}

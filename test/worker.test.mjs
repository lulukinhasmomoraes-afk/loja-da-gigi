import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import worker from '../worker/index.mjs';

test('a API pública seleciona somente colunas públicas da visão validada', async () => {
  let query;
  const db = { prepare(sql) { query = sql; return { all: async () => ({ results: [{ id: 'a', name: 'Produto', category_id: 'x', short_description: null, price_cents: 2000 }] }) }; } };
  const response = await worker.fetch(new Request('https://example.test/api/products'), { DB: db });
  assert.equal(response.status, 200);
  assert.match(query, /FROM public_products/);
  assert.doesNotMatch(query, /SELECT \*/);
  assert.equal((await response.json()).products[0].price_cents, 2000);
});

test('erros do banco não expõem detalhes internos e escritas são recusadas', async () => {
  const db = { prepare() { throw new Error('segredo interno'); } };
  const failed = await worker.fetch(new Request('https://example.test/api/products'), { DB: db });
  assert.equal(failed.status, 503);
  assert.doesNotMatch(await failed.text(), /segredo interno/);
  const post = await worker.fetch(new Request('https://example.test/api/products', { method: 'POST' }), { DB: db });
  assert.equal(post.status, 405);
});

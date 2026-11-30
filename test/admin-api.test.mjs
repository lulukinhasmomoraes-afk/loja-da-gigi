import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.mjs';

const url = 'https://store.example/api/admin/products';
const headers = { 'content-type': 'application/json', origin: 'https://store.example', 'oai-authenticated-user-id': 'owner' };
const estimate = { seconds: 3600, units: 1, powerWatts: 100, energyCentsPerKwh: 100,
  maintenanceCentsPerHour: 50, failureBps: 0, packagingCents: 150, accessoriesCents: 0,
  laborCents: 0, otherCents: 0, marginBps: 7000, feesBps: 0, dataQuality: 'estimate',
  filaments: [{ material: 'PLA', color: 'Lilás', partMilligrams: 50000, supportMilligrams: 0, purgeMilligrams: 0, centsPerKg: 8000 }] };
function database() {
  return { statements: [], prepare(sql) { return { bind: (...values) => ({ sql, values }) }; },
    async batch(statements) { this.statements = statements; } };
}

test('cadastro protegido exige configuração e identidade do proprietário', async () => {
  const request = () => new Request(url, { method: 'POST', headers, body: '{}' });
  assert.equal((await worker.fetch(request(), { DB: database() })).status, 503);
  const env = { DB: database(), TRUST_SITES_IDENTITY: 'true', ADMIN_USER_ID: 'another-owner' };
  assert.equal((await worker.fetch(request(), env)).status, 403);
  assert.equal(env.DB.statements.length, 0);
});

test('cadastro salva rascunho e custos em lote, sem publicar produto', async () => {
  const env = { DB: database(), TRUST_SITES_IDENTITY: 'true', ADMIN_USER_ID: 'owner' };
  const request = new Request(url, { method: 'POST', headers, body: JSON.stringify({ name: 'Patinha', categoryId: 'chaveiros', estimate }) });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.status, 'draft');
  assert.equal(body.calculation.totalCents, 610);
  assert.equal(env.DB.statements.length, 4);
  assert.match(env.DB.statements[0].sql, /INSERT INTO products/);
  assert.doesNotMatch(env.DB.statements[0].sql, /published/);
});

test('cadastro recusa origem externa e dados sem peso', async () => {
  const env = { DB: database(), TRUST_SITES_IDENTITY: 'true', ADMIN_USER_ID: 'owner' };
  const data = { name: 'Patinha', categoryId: 'chaveiros', estimate };
  const crossSite = new Request(url, { method: 'POST', headers: { ...headers, origin: 'https://evil.example' }, body: JSON.stringify(data) });
  assert.equal((await worker.fetch(crossSite, env)).status, 403);
  const empty = new Request(url, { method: 'POST', headers, body: JSON.stringify({ ...data, estimate: { ...estimate, filaments: [{ ...estimate.filaments[0], partMilligrams: 0 }] } }) });
  assert.equal((await worker.fetch(empty, env)).status, 400);
  assert.equal(env.DB.statements.length, 0);
});

test('cadastro persiste estimativa com migrações reais e não publica', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const file of ['0001_catalog.sql', '0002_model_candidate.sql', '0003_more_candidates.sql', '0004_pricing.sql', '0005_orders.sql', '0006_pricing_snapshot.sql']) {
    sqlite.exec(readFileSync(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
  }
  const db = { prepare(sql) { return { bind: (...values) => ({ sql, values }) }; },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try { for (const item of statements) sqlite.prepare(item.sql).run(...item.values); sqlite.exec('COMMIT'); }
      catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    } };
  const env = { DB: db, TRUST_SITES_IDENTITY: 'true', ADMIN_USER_ID: 'owner' };
  const request = new Request(url, { method: 'POST', headers, body: JSON.stringify({ name: 'Patinha', categoryId: 'chaveiros', estimate }) });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 201);
  const { id } = await response.json();
  assert.equal(sqlite.prepare('SELECT published FROM products WHERE id = ?').get(id).published, 0);
  assert.equal(sqlite.prepare('SELECT estimated_cost_cents FROM production_estimates WHERE product_id = ?').get(id).estimated_cost_cents, 610);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM public_products WHERE id = ?').get(id).n, 0);
  sqlite.close();
});

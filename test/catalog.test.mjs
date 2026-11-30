import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

function database() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../migrations/0001_catalog.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../migrations/0002_model_candidate.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../migrations/0003_more_candidates.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../migrations/0004_pricing.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../migrations/0005_orders.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../migrations/0006_pricing_snapshot.sql', import.meta.url), 'utf8'));
  return db;
}

test('os 30 produtos iniciais estão em rascunho e as vendas estão desativadas', () => {
  const db = database();
  assert.equal(db.prepare('SELECT count(*) AS total FROM products').get().total, 30);
  assert.equal(db.prepare('SELECT count(*) AS total FROM public_products').get().total, 0);
  assert.equal(db.prepare('SELECT sales_enabled FROM store_settings').get().sales_enabled, 0);
  assert.equal(db.prepare('SELECT count(*) AS total FROM print_models').get().total, 8);
  assert.equal(db.prepare("SELECT commercial_license_verified FROM product_validation WHERE product_id = 'roda-cliques'").get().commercial_license_verified, 0);
  db.close();
});

test('a vitrine exige todas as validações e preço, inclusive após alterações', () => {
  const db = database();
  db.exec("UPDATE products SET published = 1, price_cents = 2000 WHERE id = 'cubo-infinito'");
  assert.equal(db.prepare('SELECT count(*) AS total FROM public_products').get().total, 0);
  db.exec(`UPDATE product_validation SET model_found = 1, commercial_license_verified = 1,
    compatibility_verified = 1, sliced = 1, test_printed = 1, safety_verified = 1,
    cost_confirmed = 1, price_approved = 1 WHERE product_id = 'cubo-infinito'`);
  const row = db.prepare('SELECT * FROM public_products').get();
  assert.equal(row.id, 'cubo-infinito');
  assert.deepEqual(Object.keys(row), ['id', 'name', 'category_id', 'short_description', 'price_cents']);
  db.exec("UPDATE product_validation SET commercial_license_verified = 0 WHERE product_id = 'cubo-infinito'");
  assert.equal(db.prepare('SELECT count(*) AS total FROM public_products').get().total, 0);
  db.close();
});

test('dados de fatiamento ficam privados e validam quantidades', () => {
  const db = database();
  db.exec("INSERT INTO production_estimates (product_id, seconds, units, data_quality) VALUES ('cubo-infinito', 3600, 2, 'estimate')");
  db.exec("INSERT INTO estimate_filaments (id, product_id, material, color, cents_per_kg, part_milligrams, support_milligrams, purge_milligrams) VALUES ('f1', 'cubo-infinito', 'PLA', 'Lilás', 8000, 10000, 1000, 2000)");
  assert.throws(() => db.exec("INSERT INTO production_estimates (product_id, seconds, units, data_quality) VALUES ('clicker-duplo', 1, 0, 'estimate')"));
  const columns = db.prepare('PRAGMA table_info(public_products)').all().map(column => column.name);
  assert.deepEqual(columns, ['id', 'name', 'category_id', 'short_description', 'price_cents']);
  db.close();
});

test('Pix começa aguardando e confirmação exige registro explícito', () => {
  const db = database();
  db.exec("INSERT INTO orders (id, fulfillment, subtotal_cents, total_cents) VALUES ('o1', 'in_person', 1000, 1000)");
  db.exec("INSERT INTO payments (id, order_id, method) VALUES ('p1', 'o1', 'pix_manual')");
  assert.equal(db.prepare("SELECT status FROM payments WHERE id = 'p1'").get().status, 'awaiting_payment');
  assert.throws(() => db.exec("UPDATE payments SET status = 'confirmed' WHERE id = 'p1'"));
  assert.equal(db.prepare("SELECT status FROM payments WHERE id = 'p1'").get().status, 'awaiting_payment');
  db.close();
});

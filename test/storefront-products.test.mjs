import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';

test('cada produto da vitrine possui STL e imagem local', () => {
  const products = JSON.parse(readFileSync(new URL('../src/printable-products.json', import.meta.url), 'utf8'));
  assert.ok(products.length > 0);
  assert.equal(new Set(products.map(product => product.id)).size, products.length);
  for (const product of products) {
    assert.match(product.model, /^\/modelos\/[a-z0-9-]+\.stl$/);
    assert.match(product.image, /^\/images\/modelos\/[a-z0-9-]+\.webp$/);
    const model = new URL(`../public${product.model}`, import.meta.url);
    assert.ok(existsSync(model), `STL ausente: ${product.id}`);
    assert.ok(existsSync(new URL(`../public${product.image}`, import.meta.url)), `Imagem ausente: ${product.id}`);
    const data = readFileSync(model);
    assert.ok(data.length > 84);
    assert.equal(data.length, 84 + 50 * data.readUInt32LE(80), `STL binário inválido: ${product.id}`);
  }
});

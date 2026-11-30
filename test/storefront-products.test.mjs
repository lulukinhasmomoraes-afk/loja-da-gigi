import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';

test('cada produto da vitrine possui foto, origem e licença comercial identificada', () => {
  const products = JSON.parse(readFileSync(new URL('../src/printable-products.json', import.meta.url), 'utf8'));
  assert.ok(products.length > 0);
  assert.equal(new Set(products.map(product => product.id)).size, products.length);
  for (const product of products) {
    assert.match(product.model, /^https:\/\/www\.printables\.com\/model\//);
    assert.match(product.source, /^https:\/\/www\.printables\.com\/model\//);
    assert.equal(product.license, 'CC BY-SA 4.0');
    assert.equal(product.licenseUrl, 'https://creativecommons.org/licenses/by-sa/4.0/');
    assert.ok(product.author);
    assert.match(product.image, /^\/images\/modelos\/[a-z0-9-]+\.webp$/);
    assert.ok(existsSync(new URL(`../public${product.image}`, import.meta.url)), `Imagem ausente: ${product.id}`);
  }
});

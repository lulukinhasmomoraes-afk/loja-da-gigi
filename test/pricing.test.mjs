import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { minimumPriceCents, roundUpToNinety } from '../src/pricing.mjs';

test('margem de 70% sobre custo de R$ 6 resulta em R$ 20', () => {
  assert.equal(minimumPriceCents(600, 7000), 2000);
});

test('taxas reduzem a parcela disponível para cobrir custos', () => {
  assert.equal(minimumPriceCents(600, 7000, 500), 2400);
  assert.throws(() => minimumPriceCents(600, 7000, 3000), RangeError);
});

test('arredondamento comercial nunca reduz o preço', () => {
  for (const value of [0, 1, 90, 91, 1990, 2000]) {
    const rounded = roundUpToNinety(value);
    assert.ok(rounded >= value);
    assert.equal(rounded % 100, 90);
  }
});

test('rejeita valores inválidos', () => {
  assert.throws(() => minimumPriceCents(-1, 7000), RangeError);
  assert.throws(() => minimumPriceCents(1.5, 7000), RangeError);
  assert.throws(() => roundUpToNinety(Number.MAX_SAFE_INTEGER), RangeError);
});

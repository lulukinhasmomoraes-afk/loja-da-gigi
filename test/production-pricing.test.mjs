import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { calculateProductionPrice } from '../src/pricing.mjs';

const defaults = {
  filaments: [{ milligrams: 50000, centsPerKg: 8000 }], seconds: 3600,
  powerWatts: 100, energyCentsPerKwh: 100, maintenanceCentsPerHour: 50,
  failureBps: 0, units: 1, packagingCents: 150, accessoriesCents: 0,
  laborCents: 0, otherCents: 0, marginBps: 7000, feesBps: 0,
};

test('soma filamento, energia estimada, manutenção e embalagem', () => {
  const result = calculateProductionPrice(defaults);
  assert.equal(result.filamentCentsPerBatch, 400);
  assert.equal(result.energyCentsPerBatch, 10);
  assert.equal(result.maintenanceCentsPerBatch, 50);
  assert.equal(result.totalCents, 610);
  assert.equal(result.minimumPriceCents, 2034);
  assert.equal(result.recommendedPriceCents, 2090);
  assert.equal(result.energyKwhEstimate, 0.1);
});

test('soma materiais, inclusive purga e suportes, com preços diferentes', () => {
  const result = calculateProductionPrice({ ...defaults,
    filaments: [{ milligrams: 20000, centsPerKg: 8000 }, { milligrams: 30000, centsPerKg: 10000 }] });
  assert.equal(result.filamentCentsPerBatch, 460);
  assert.equal(result.totalCents, 670);
});

test('aplica falhas antes de dividir o lote e adicionar despesas unitárias', () => {
  const result = calculateProductionPrice({ ...defaults, failureBps: 1000, units: 2 });
  assert.equal(result.totalCents, 406);
});

test('recusa taxa de falha ou margem que inviabilizem o cálculo', () => {
  assert.throws(() => calculateProductionPrice({ ...defaults, failureBps: 10000 }), RangeError);
  assert.throws(() => calculateProductionPrice({ ...defaults, marginBps: 7000, feesBps: 3000 }), RangeError);
  assert.throws(() => calculateProductionPrice({ ...defaults, units: 0 }), RangeError);
});

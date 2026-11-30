/** Monetary inputs and results use cents. Percentage inputs use basis points. */
export function minimumPriceCents(costCents, marginBps, feesBps = 0) {
  for (const value of [costCents, marginBps, feesBps]) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Valores devem ser inteiros não negativos.');
  }
  const denominator = 10000n - BigInt(marginBps) - BigInt(feesBps);
  if (denominator <= 0n) throw new RangeError('Margem e taxas devem somar menos de 100%.');
  const numerator = BigInt(costCents) * 10000n;
  const result = (numerator + denominator - 1n) / denominator;
  if (result > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError('Valor fora do limite seguro.');
  return Number(result);
}

/** Round upward to the next amount ending in 90 centavos. */
export function roundUpToNinety(priceCents) {
  if (!Number.isSafeInteger(priceCents) || priceCents < 0) throw new RangeError('Preço inválido.');
  const price = BigInt(priceCents);
  const remainder = price % 100n;
  const result = price - remainder + (remainder <= 90n ? 90n : 190n);
  if (result > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError('Valor fora do limite seguro.');
  return Number(result);
}

/**
 * Calculates a batch using integer units. Filament weights are milligrams,
 * filament prices and other money values are cents, time is seconds and
 * percentages are basis points. All batch inputs include support and purge.
 */
export function calculateProductionPrice(input) {
  const fields = [input.seconds, input.powerWatts, input.energyCentsPerKwh,
    input.maintenanceCentsPerHour, input.failureBps, input.units,
    input.packagingCents, input.accessoriesCents, input.laborCents,
    input.otherCents, input.marginBps, input.feesBps];
  if (!Array.isArray(input.filaments) || input.filaments.length === 0 ||
      fields.some(value => !Number.isSafeInteger(value) || value < 0) ||
      input.filaments.some(item => !Number.isSafeInteger(item.milligrams) || item.milligrams < 0 ||
        !Number.isSafeInteger(item.centsPerKg) || item.centsPerKg < 0)) {
    throw new RangeError('Informe valores inteiros não negativos e ao menos um material.');
  }
  if (input.units < 1 || input.failureBps >= 10000 || input.marginBps + input.feesBps >= 10000) {
    throw new RangeError('Quantidade, taxa de falhas, margem ou taxas inválidas.');
  }
  // Common denominator for mg/kg, watt-seconds/kWh and seconds/hour.
  const scale = 3600000000n;
  const filament = input.filaments.reduce((sum, item) =>
    sum + BigInt(item.milligrams) * BigInt(item.centsPerKg) * 3600n, 0n);
  const energy = BigInt(input.seconds) * BigInt(input.powerWatts) * BigInt(input.energyCentsPerKwh) * 1000n;
  const maintenance = BigInt(input.seconds) * BigInt(input.maintenanceCentsPerHour) * 1000000n;
  const batch = filament + energy + maintenance;
  const denominator = scale * BigInt(10000 - input.failureBps) * BigInt(input.units);
  const unitExtras = BigInt(input.packagingCents) + BigInt(input.accessoriesCents) +
    BigInt(input.laborCents) + BigInt(input.otherCents);
  const totalNumerator = batch * 10000n + unitExtras * denominator;
  const totalCents = (totalNumerator + denominator - 1n) / denominator;
  if (totalCents > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError('Valor fora do limite seguro.');
  const priceCents = minimumPriceCents(Number(totalCents), input.marginBps, input.feesBps);
  const roundUpBatch = value => {
    const result = (value + scale - 1n) / scale;
    if (result > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError('Valor fora do limite seguro.');
    return Number(result);
  };
  return {
    filamentCentsPerBatch: roundUpBatch(filament),
    energyCentsPerBatch: roundUpBatch(energy),
    maintenanceCentsPerBatch: roundUpBatch(maintenance),
    totalCents: Number(totalCents),
    minimumPriceCents: priceCents,
    recommendedPriceCents: roundUpToNinety(priceCents),
    energyKwhEstimate: input.seconds * input.powerWatts / 3600000,
  };
}

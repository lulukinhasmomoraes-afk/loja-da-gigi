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

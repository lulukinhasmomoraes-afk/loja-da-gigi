export interface ProductionPriceInput {
  filaments: Array<{ milligrams: number; centsPerKg: number }>;
  seconds: number;
  powerWatts: number;
  energyCentsPerKwh: number;
  maintenanceCentsPerHour: number;
  failureBps: number;
  units: number;
  packagingCents: number;
  accessoriesCents: number;
  laborCents: number;
  otherCents: number;
  marginBps: number;
  feesBps: number;
}
export interface ProductionPriceResult {
  filamentCentsPerBatch: number;
  energyCentsPerBatch: number;
  maintenanceCentsPerBatch: number;
  totalCents: number;
  minimumPriceCents: number;
  recommendedPriceCents: number;
  energyKwhEstimate: number;
}
export function calculateProductionPrice(input: ProductionPriceInput): ProductionPriceResult;

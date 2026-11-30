-- Private administrative data. Money is stored in cents and rates in basis points.
CREATE TABLE pricing_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  energy_cents_per_kwh INTEGER NOT NULL DEFAULT 100 CHECK (energy_cents_per_kwh >= 0),
  power_watts INTEGER NOT NULL DEFAULT 100 CHECK (power_watts >= 0),
  maintenance_cents_per_hour INTEGER NOT NULL DEFAULT 50 CHECK (maintenance_cents_per_hour >= 0),
  failure_bps INTEGER NOT NULL DEFAULT 1000 CHECK (failure_bps >= 0 AND failure_bps < 10000),
  packaging_cents INTEGER NOT NULL DEFAULT 150 CHECK (packaging_cents >= 0),
  margin_bps INTEGER NOT NULL DEFAULT 7000 CHECK (margin_bps >= 0 AND margin_bps < 10000),
  fees_bps INTEGER NOT NULL DEFAULT 0 CHECK (fees_bps >= 0 AND fees_bps < 10000),
  CHECK (margin_bps + fees_bps < 10000)
);

CREATE TABLE production_estimates (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  seconds INTEGER NOT NULL CHECK (seconds > 0),
  units INTEGER NOT NULL CHECK (units > 0),
  accessories_cents INTEGER NOT NULL DEFAULT 0 CHECK (accessories_cents >= 0),
  labor_cents INTEGER NOT NULL DEFAULT 0 CHECK (labor_cents >= 0),
  other_cents INTEGER NOT NULL DEFAULT 0 CHECK (other_cents >= 0),
  data_quality TEXT NOT NULL CHECK (data_quality IN ('estimate', 'confirmed')),
  profile_notes TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE estimate_filaments (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES production_estimates(product_id) ON DELETE CASCADE,
  material TEXT NOT NULL,
  color TEXT NOT NULL,
  supplier TEXT,
  cents_per_kg INTEGER NOT NULL CHECK (cents_per_kg >= 0),
  part_milligrams INTEGER NOT NULL CHECK (part_milligrams >= 0),
  support_milligrams INTEGER NOT NULL DEFAULT 0 CHECK (support_milligrams >= 0),
  purge_milligrams INTEGER NOT NULL DEFAULT 0 CHECK (purge_milligrams >= 0)
);

CREATE INDEX idx_estimate_filaments_product ON estimate_filaments(product_id);

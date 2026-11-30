-- A saved estimate keeps the assumptions used at the time of calculation.
ALTER TABLE production_estimates ADD COLUMN power_watts INTEGER NOT NULL DEFAULT 100 CHECK (power_watts >= 0);
ALTER TABLE production_estimates ADD COLUMN energy_cents_per_kwh INTEGER NOT NULL DEFAULT 100 CHECK (energy_cents_per_kwh >= 0);
ALTER TABLE production_estimates ADD COLUMN maintenance_cents_per_hour INTEGER NOT NULL DEFAULT 50 CHECK (maintenance_cents_per_hour >= 0);
ALTER TABLE production_estimates ADD COLUMN failure_bps INTEGER NOT NULL DEFAULT 1000 CHECK (failure_bps >= 0 AND failure_bps < 10000);
ALTER TABLE production_estimates ADD COLUMN packaging_cents INTEGER NOT NULL DEFAULT 150 CHECK (packaging_cents >= 0);
ALTER TABLE production_estimates ADD COLUMN margin_bps INTEGER NOT NULL DEFAULT 7000 CHECK (margin_bps >= 0 AND margin_bps < 10000);
ALTER TABLE production_estimates ADD COLUMN fees_bps INTEGER NOT NULL DEFAULT 0 CHECK (fees_bps >= 0 AND fees_bps < 10000);
ALTER TABLE production_estimates ADD COLUMN estimated_cost_cents INTEGER CHECK (estimated_cost_cents IS NULL OR estimated_cost_cents >= 0);
ALTER TABLE production_estimates ADD COLUMN suggested_price_cents INTEGER CHECK (suggested_price_cents IS NULL OR suggested_price_cents >= 0);

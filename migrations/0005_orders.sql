-- Order data stays private. Prices are immutable snapshots in integer cents.
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN (
    'received', 'awaiting_payment', 'payment_confirmed', 'production_queue',
    'printing', 'finishing', 'quality_check', 'ready', 'delivered', 'cancelled'
  )),
  fulfillment TEXT NOT NULL CHECK (fulfillment = 'in_person'),
  subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents >= 0),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  name_snapshot TEXT NOT NULL,
  color_snapshot TEXT,
  personalization_snapshot TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0)
);

CREATE TABLE payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method = 'pix_manual'),
  status TEXT NOT NULL DEFAULT 'awaiting_payment' CHECK (status IN (
    'awaiting_payment', 'under_review', 'confirmed', 'cancelled'
  )),
  confirmed_at TEXT,
  CHECK ((status = 'confirmed' AND confirmed_at IS NOT NULL) OR
         (status <> 'confirmed' AND confirmed_at IS NULL))
);

CREATE INDEX idx_orders_status ON orders(status, created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);

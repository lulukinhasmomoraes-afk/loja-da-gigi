PRAGMA foreign_keys = ON;

CREATE TABLE store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  sales_enabled INTEGER NOT NULL DEFAULT 0 CHECK (sales_enabled IN (0, 1)),
  whatsapp TEXT,
  pix_configured INTEGER NOT NULL DEFAULT 0 CHECK (pix_configured IN (0, 1))
);
INSERT INTO store_settings (id) VALUES (1);

CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  display_order INTEGER NOT NULL
);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  short_description TEXT,
  price_cents INTEGER CHECK (price_cents IS NULL OR price_cents >= 0),
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1)),
  archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- These records are private and must never be returned by public endpoints.
CREATE TABLE product_validation (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  model_found INTEGER NOT NULL DEFAULT 0 CHECK (model_found IN (0, 1)),
  commercial_license_verified INTEGER NOT NULL DEFAULT 0 CHECK (commercial_license_verified IN (0, 1)),
  compatibility_verified INTEGER NOT NULL DEFAULT 0 CHECK (compatibility_verified IN (0, 1)),
  sliced INTEGER NOT NULL DEFAULT 0 CHECK (sliced IN (0, 1)),
  test_printed INTEGER NOT NULL DEFAULT 0 CHECK (test_printed IN (0, 1)),
  safety_verified INTEGER NOT NULL DEFAULT 0 CHECK (safety_verified IN (0, 1)),
  cost_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (cost_confirmed IN (0, 1)),
  price_approved INTEGER NOT NULL DEFAULT 0 CHECK (price_approved IN (0, 1))
);

CREATE TABLE print_models (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  original_name TEXT, author TEXT, platform TEXT, source_url TEXT, file_url TEXT,
  license TEXT, license_evidence TEXT, license_checked_at TEXT, attribution TEXT,
  image_rights TEXT, dimensions TEXT, material TEXT, profile TEXT,
  weight_notes TEXT, time_notes TEXT, support_notes TEXT, purge_notes TEXT,
  units_per_plate INTEGER CHECK (units_per_plate IS NULL OR units_per_plate > 0),
  accessories TEXT, safety_notes TEXT
);

CREATE INDEX idx_products_category ON products(category_id, published, archived);
CREATE INDEX idx_print_models_product ON print_models(product_id);

-- Public data is a whitelist. Private model and production fields are excluded.
CREATE VIEW public_products AS
SELECT p.id, p.name, p.category_id, p.short_description, p.price_cents
FROM products p
JOIN product_validation v ON v.product_id = p.id
WHERE p.published = 1 AND p.archived = 0 AND p.price_cents IS NOT NULL
  AND v.model_found = 1 AND v.commercial_license_verified = 1
  AND v.compatibility_verified = 1 AND v.sliced = 1 AND v.test_printed = 1
  AND v.safety_verified = 1 AND v.cost_confirmed = 1 AND v.price_approved = 1;

INSERT INTO categories (id, name, display_order) VALUES
  ('sensoriais', 'Sensoriais', 1), ('chaveiros', 'Chaveiros funcionais', 2),
  ('cozinha', 'Cozinha criativa', 3), ('gamer', 'Gamer e tecnologia', 4),
  ('organizacao', 'Organização', 5);

INSERT INTO products (id, name, category_id) VALUES
  ('clicker-individual', 'Clicker sensorial individual', 'sensoriais'),
  ('clicker-duplo', 'Clicker sensorial duplo', 'sensoriais'),
  ('clicker-quatro', 'Clicker sensorial de quatro botões', 'sensoriais'),
  ('roda-cliques', 'Roda sensorial de cliques', 'sensoriais'),
  ('cubo-infinito', 'Cubo infinito', 'sensoriais'),
  ('cubo-articulado', 'Cubo articulado', 'sensoriais'),
  ('estrela-expansivel', 'Estrela expansível sensorial', 'sensoriais'),
  ('estrela-articulada', 'Estrela articulada', 'sensoriais'),
  ('manta-flexivel', 'Manta flexível satisfatória', 'sensoriais'),
  ('anel-giratorio', 'Anel sensorial giratório', 'sensoriais'),
  ('engrenagem', 'Engrenagem sensorial', 'sensoriais'),
  ('espiral', 'Espiral ou mecanismo flexível', 'sensoriais'),
  ('patinha-lacre', 'Chaveiro abridor de lacre em forma de pata', 'chaveiros'),
  ('chaveiro-celular', 'Chaveiro suporte de celular', 'chaveiros'),
  ('chaveiro-cabos', 'Chaveiro organizador de cabos', 'chaveiros'),
  ('chaveiro-nome', 'Chaveiro personalizado com nome', 'chaveiros'),
  ('porta-fichas', 'Chaveiro porta-fichas', 'chaveiros'),
  ('enrolador', 'Chaveiro enrolador de fones ou cabos', 'chaveiros'),
  ('macaco-bananas', 'Macaquinho suporte para bananas', 'cozinha'),
  ('saches', 'Organizador de sachês', 'cozinha'),
  ('fechador', 'Fechador de embalagens', 'cozinha'),
  ('suporte-controle', 'Suporte de mesa para controle DualSense', 'gamer'),
  ('celular-dobravel', 'Suporte de celular dobrável', 'gamer'),
  ('celular-mesa', 'Suporte de celular de mesa', 'gamer'),
  ('acessorios-gamer', 'Organizador de acessórios gamer', 'gamer'),
  ('cabos-mesa', 'Organizador de cabos de mesa', 'organizacao'),
  ('modular', 'Organizador modular', 'organizacao'),
  ('porta-canetas', 'Porta-canetas criativo', 'organizacao'),
  ('pequenos-acessorios', 'Organizador de pequenos acessórios', 'organizacao'),
  ('porta-joias', 'Porta-joias compacto', 'organizacao');

INSERT INTO product_validation (product_id) SELECT id FROM products;

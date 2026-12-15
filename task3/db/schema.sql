CREATE TABLE IF NOT EXISTS inventory_items (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  location VARCHAR(80) NOT NULL DEFAULT 'Unassigned',
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reorder_level INTEGER NOT NULL DEFAULT 5 CHECK (reorder_level >= 0),
  unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO inventory_items (sku, name, category, location, quantity, reorder_level, unit_price)
VALUES
  ('ELEC-101', 'Arduino Uno R3 Kit', 'Electronics', 'Rack A1', 18, 5, 650.00),
  ('CBL-204', 'USB-C Braided Cable (1.5m)', 'Cables & Adapters', 'Bin B2', 4, 8, 220.00),
  ('CMP-309', '10k Ohm Resistor Pack (100 pcs)', 'Components', 'Drawer C1', 0, 6, 120.00),
  ('TLS-412', 'Digital Multimeter', 'Tools & Lab', 'Shelf D3', 9, 3, 1150.00)
ON CONFLICT (sku) DO NOTHING;
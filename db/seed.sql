-- Seed data for Wichwei Mills Limited (development only)
-- Run AFTER schema.sql

-- pgcrypto lets PostgreSQL create bcrypt password hashes.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Development passwords: Admin@12345 and Staff@12345.
-- Change them before deploying publicly.
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Admin User', 'admin@wichwei.com', crypt('Admin@12345', gen_salt('bf', 10)), 'admin'),
  ('Store Staff', 'staff@wichwei.com', crypt('Staff@12345', gen_salt('bf', 10)), 'staff');

INSERT INTO items (name, sku, category, unit, quantity, reorder_level) VALUES
  ('Wheat Flour (50kg bag)',            'FLR-WHT-50', 'Flour',     'bag',    320, 100),
  ('Cassava Flour (50kg bag)',          'FLR-CAS-50', 'Flour',     'bag',     45,  60),
  ('Corn Flour (50kg bag)',             'FLR-CRN-50', 'Flour',     'bag',    150,  50),
  ('Fortified Sugar (50kg bag)',        'SUG-FRT-50', 'Sugar',     'bag',    400, 100),
  ('Non-Fortified Sugar (50kg bag)',    'SUG-NFT-50', 'Sugar',     'bag',     90, 100),
  ('Long Grain Rice (50kg bag)',        'RIC-LNG-50', 'Rice',      'bag',    260,  80),
  ('Medium Grain Rice (50kg bag)',      'RIC-MED-50', 'Rice',      'bag',     75,  75),
  ('Molasses',                          'MOL-001',    'Molasses',  'litre', 1200, 500),
  ('Spaghetti (carton)',                'SPG-001',    'Spaghetti', 'carton', 600, 150),
  ('Soybean Cooking Oil',               'OIL-SOY-25', 'Oil',       'litre',  800, 300),
  ('Peanut Cooking Oil',                'OIL-PNT-25', 'Oil',       'litre',  180, 200);

-- Rule: every quantity must be backed by a stock movement.
-- So each item's starting stock is recorded as an "in" movement by the admin.
INSERT INTO stock_movements (item_id, user_id, type, quantity, note)
SELECT i.id,
       (SELECT id FROM users WHERE email = 'admin@wichwei.com'),
       'in',
       i.quantity,
       'Opening stock'
FROM items i
WHERE i.quantity > 0;
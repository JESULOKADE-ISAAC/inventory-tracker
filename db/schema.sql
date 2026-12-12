-- Inventory and Stock Tracker: database schema
-- WARNING: the DROP lines delete existing data. Fine for development only.

DROP TABLE IF EXISTS stock_movements;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash TEXT          NOT NULL,
  role          VARCHAR(10)   NOT NULL CHECK (role IN ('admin', 'staff')),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE items (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(150)  NOT NULL,
  sku           VARCHAR(50)   NOT NULL UNIQUE,
  category      VARCHAR(50)   NOT NULL,
  unit          VARCHAR(20)   NOT NULL,
  quantity      INTEGER       NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reorder_level INTEGER       NOT NULL DEFAULT 0 CHECK (reorder_level >= 0),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE stock_movements (
  id         SERIAL PRIMARY KEY,
  item_id    INTEGER      NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  user_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  type       VARCHAR(3)   NOT NULL CHECK (type IN ('in', 'out')),
  quantity   INTEGER      NOT NULL CHECK (quantity > 0),
  note       TEXT,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Indexes for the queries we will run most (history per item, recent activity)
CREATE INDEX idx_stock_movements_item_id ON stock_movements(item_id);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at);
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS ingredients (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  price      INTEGER NOT NULL DEFAULT 0,   -- rupees, when added as an extra
  kcal       INTEGER NOT NULL DEFAULT 0,
  veg        BOOLEAN NOT NULL DEFAULT TRUE,
  allergens  TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS dishes (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  cuisine     TEXT NOT NULL,
  veg         BOOLEAN NOT NULL,
  price       INTEGER NOT NULL,
  prep_mins   INTEGER NOT NULL,
  stock       INTEGER NOT NULL DEFAULT 0,
  active      BOOLEAN NOT NULL DEFAULT TRUE
);

-- role = 'base' (comes with the dish) or 'extra' (optional add-on)
CREATE TABLE IF NOT EXISTS dish_ingredients (
  dish_id       TEXT REFERENCES dishes(id) ON DELETE CASCADE,
  ingredient_id TEXT REFERENCES ingredients(id),
  role          TEXT NOT NULL CHECK (role IN ('base','extra')),
  removable     BOOLEAN NOT NULL DEFAULT TRUE,
  position      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dish_id, ingredient_id, role)
);

CREATE TABLE IF NOT EXISTS orders (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name      TEXT NOT NULL,
  phone              TEXT NOT NULL,
  address            TEXT NOT NULL,
  status             TEXT NOT NULL DEFAULT 'PENDING_PAYMENT',
  subtotal           INTEGER NOT NULL,
  tax                INTEGER NOT NULL,
  delivery_fee       INTEGER NOT NULL,
  total              INTEGER NOT NULL,
  razorpay_order_id  TEXT UNIQUE,
  hold_expires_at    TIMESTAMPTZ NOT NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status, created_at);

CREATE TABLE IF NOT EXISTS order_items (
  id          BIGSERIAL PRIMARY KEY,
  order_id    UUID REFERENCES orders(id) ON DELETE CASCADE,
  dish_id     TEXT REFERENCES dishes(id),
  qty         INTEGER NOT NULL CHECK (qty > 0),
  unit_price  INTEGER NOT NULL,
  removed     TEXT[] NOT NULL DEFAULT '{}',
  added       TEXT[] NOT NULL DEFAULT '{}'
);

-- append-only audit log of every status change
CREATE TABLE IF NOT EXISTS order_events (
  id         BIGSERIAL PRIMARY KEY,
  order_id   UUID REFERENCES orders(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  note       TEXT,
  at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  razorpay_payment_id TEXT PRIMARY KEY,          -- unique → webhook is idempotent
  order_id            UUID REFERENCES orders(id),
  amount              INTEGER NOT NULL,          -- paise
  status              TEXT NOT NULL,
  raw                 JSONB,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  key         TEXT PRIMARY KEY,
  status_code INTEGER NOT NULL,
  response    JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- transactional outbox: events written in the same transaction as the state change
CREATE TABLE IF NOT EXISTS outbox (
  id           BIGSERIAL PRIMARY KEY,
  topic        TEXT NOT NULL,
  payload      JSONB NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS outbox_pending_idx ON outbox(id) WHERE processed_at IS NULL;

CREATE TABLE IF NOT EXISTS users (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone      TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  address    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id);

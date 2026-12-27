CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE events (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  venue     TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE bookings (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id),
  event_id   INTEGER NOT NULL REFERENCES events(id),
  amount     INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TYPE payment_status AS ENUM ('created', 'paid', 'failed', 'refund_pending', 'refunded');

-- One row for each try at paying. It is saved before the payment window opens
CREATE TABLE payments (
  id                  SERIAL PRIMARY KEY,
  user_id             INTEGER NOT NULL REFERENCES users(id),
  event_id            INTEGER NOT NULL REFERENCES events(id),
  amount              INTEGER NOT NULL,
  status              payment_status NOT NULL DEFAULT 'created',
  razorpay_order_id   TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  booking_id          INTEGER REFERENCES bookings(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TYPE seat_status AS ENUM ('available', 'held', 'sold');

CREATE TABLE seats (
  id          SERIAL PRIMARY KEY,
  event_id    INTEGER NOT NULL REFERENCES events(id),
  seat_number TEXT NOT NULL,
  price       INTEGER NOT NULL,
  status      seat_status NOT NULL DEFAULT 'available',
  held_until  TIMESTAMPTZ,
  held_by     INTEGER REFERENCES users(id),
  booking_id  INTEGER REFERENCES bookings(id),
  payment_id  INTEGER REFERENCES payments(id),
  UNIQUE (event_id, seat_number)
);

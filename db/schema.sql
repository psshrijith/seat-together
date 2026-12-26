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
  UNIQUE (event_id, seat_number)
);

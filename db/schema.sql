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

CREATE TYPE seat_status AS ENUM ('available', 'held', 'sold');

CREATE TABLE seats (
  id          SERIAL PRIMARY KEY,
  event_id    INTEGER NOT NULL REFERENCES events(id),
  seat_number TEXT NOT NULL,
  price       INTEGER NOT NULL,
  status      seat_status NOT NULL DEFAULT 'available',
  held_until  TIMESTAMPTZ,
  held_by     INTEGER REFERENCES users(id),
  UNIQUE (event_id, seat_number)
);

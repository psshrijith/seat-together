CREATE TABLE events (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  venue     TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL
);

CREATE TYPE seat_status AS ENUM ('available', 'sold');

CREATE TABLE seats (
  id          SERIAL PRIMARY KEY,
  event_id    INTEGER NOT NULL REFERENCES events(id),
  seat_number TEXT NOT NULL,
  price       INTEGER NOT NULL,
  status      seat_status NOT NULL DEFAULT 'available',
  UNIQUE (event_id, seat_number)
);
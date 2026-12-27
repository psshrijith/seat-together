-- Adds events without deleting anything. Safe to run again: an event that already exists is skipped.
WITH wanted (name, venue, starts_at, front_price, back_price) AS (
  VALUES
    ('Shadow Play', 'Ranga Mandir, Bengaluru', '2027-02-06 19:30+05:30'::timestamptz, 700, 450),
    ('Acoustic Sundown', 'The Courtyard, Hyderabad', '2027-02-13 18:00+05:30'::timestamptz, 550, 350),
    ('Dance in the Dark', 'Grand Hall, Mumbai', '2027-02-20 20:00+05:30'::timestamptz, 1200, 800)
),
added AS (
  INSERT INTO events (name, venue, starts_at)
  SELECT name, venue, starts_at FROM wanted
  WHERE NOT EXISTS (SELECT 1 FROM events WHERE events.name = wanted.name)
  ORDER BY starts_at
  RETURNING id, name
)
-- Each new event gets rows A to D, with 6 seats in a row. Rows A and B cost more
INSERT INTO seats (event_id, seat_number, price)
SELECT added.id, seat_row || seat_no, CASE WHEN seat_row IN ('A', 'B') THEN front_price ELSE back_price END
FROM added
JOIN wanted ON wanted.name = added.name
CROSS JOIN unnest(ARRAY['A', 'B', 'C', 'D']) AS seat_row
CROSS JOIN generate_series(1, 6) AS seat_no
ORDER BY added.id, seat_row, seat_no;

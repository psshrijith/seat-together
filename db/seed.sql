-- Test data only: the next line deletes every event, seat, booking and payment.
TRUNCATE events, seats, bookings, payments RESTART IDENTITY;

INSERT INTO events (name, venue, starts_at)
VALUES ('Rock Night', 'City Hall, Bengaluru', '2027-01-16 19:00+05:30');

INSERT INTO seats (event_id, seat_number, price, status) VALUES
  (1, 'A1', 500, 'available'),
  (1, 'A2', 500, 'available'),
  (1, 'A3', 500, 'available'),
  (1, 'B1', 300, 'available'),
  (1, 'B2', 300, 'sold'),
  (1, 'B3', 300, 'available');

-- More events, each with rows A and B of three seats
INSERT INTO events (name, venue, starts_at) VALUES
  ('Comedy Hour', 'Laugh Club, Mumbai', '2027-01-17 20:00+05:30'),
  ('Jazz Evening', 'Blue Room, Chennai', '2027-01-23 18:30+05:30'),
  ('Classical Morning', 'Music Academy, Chennai', '2027-01-31 10:00+05:30');

INSERT INTO seats (event_id, seat_number, price) VALUES
  (2, 'A1', 400), (2, 'A2', 400), (2, 'A3', 400),
  (2, 'B1', 200), (2, 'B2', 200), (2, 'B3', 200),
  (3, 'A1', 900), (3, 'A2', 900), (3, 'A3', 900),
  (3, 'B1', 600), (3, 'B2', 600), (3, 'B3', 600),
  (4, 'A1', 350), (4, 'A2', 350), (4, 'A3', 350),
  (4, 'B1', 250), (4, 'B2', 250), (4, 'B3', 250);

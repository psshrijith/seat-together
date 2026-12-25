-- Test data only: the next line deletes every row in both tables.
TRUNCATE events, seats RESTART IDENTITY;

INSERT INTO events (name, venue, starts_at)
VALUES ('Rock Night', 'City Hall, Bengaluru', '2027-01-16 19:00+05:30');

INSERT INTO seats (event_id, seat_number, price, status) VALUES
  (1, 'A1', 500, 'available'),
  (1, 'A2', 500, 'available'),
  (1, 'A3', 500, 'available'),
  (1, 'B1', 300, 'available'),
  (1, 'B2', 300, 'sold'),
  (1, 'B3', 300, 'available');

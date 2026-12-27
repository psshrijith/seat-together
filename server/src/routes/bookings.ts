import { Router } from "express";
import { checkId } from "../middleware/checkId.ts";
import { pool } from "../db.ts";
import { isListOfIds } from "../utils/isListOfIds.ts";
import { requireUser } from "../sessions.ts";
import { HttpError, inTransaction } from "../utils/transaction.ts";

export const bookingsRouter = Router();
bookingsRouter.param("id", checkId);

const MAX_SEATS = 6;

// Hold seats for 10 minutes
bookingsRouter.post("/events/:id/bookings", requireUser, async (req, res) => {
  const seatIds = req.body?.seatIds;
  if (!isListOfIds(seatIds)) {
    res.status(400).json({ error: "Choose at least one seat" });
    return;
  }
  const userId = res.locals.user.id;

  await inTransaction(async (client) => {
    // One booking at a time for each user, so two tabs can't get past the limit together
    await client.query("SELECT 1 FROM users WHERE id = $1 FOR NO KEY UPDATE", [userId]);

    const event = await client.query("SELECT 1 FROM events WHERE id = $1 AND starts_at > now()", [
      req.params.id,
    ]);
    if (event.rows.length === 0) throw new HttpError(409, "This event has already started");

    // Step 1: read the seats and lock them
    const result = await client.query(
      `SELECT id, is_active AND held_by = $3 AS is_mine, status = 'sold' OR is_active AS is_taken
       FROM (
         SELECT *, status = 'held' AND held_until > now() AS is_active
         FROM seats WHERE event_id = $1 AND id = ANY($2) ORDER BY id FOR UPDATE
       ) AS wanted_seats`,
      [req.params.id, seatIds, userId],
    );
    if (result.rows.length !== seatIds.length) throw new HttpError(404, "Seat not found");

    // Step 2: check they are free. A seat this user already holds is fine, and keeps its time
    const newSeats = result.rows.filter((seat) => !seat.is_mine);
    if (newSeats.some((seat) => seat.is_taken)) {
      throw new HttpError(409, "Someone already took one of these seats");
    }

    // Step 3: check the limit
    const owned = await client.query(
      `SELECT count(*)::int AS total FROM seats LEFT JOIN bookings ON bookings.id = seats.booking_id
       WHERE seats.event_id = $1 AND (
         (seats.status = 'held' AND seats.held_until > now() AND seats.held_by = $2)
         OR (seats.status = 'sold' AND bookings.user_id = $2)
       )`,
      [req.params.id, userId],
    );
    if (owned.rows[0].total + newSeats.length > MAX_SEATS) {
      throw new HttpError(409, `You can have at most ${MAX_SEATS} seats for one event`);
    }

    // Step 4: hold them. If someone else held a seat before, it leaves that person's bill
    await client.query(
      `UPDATE seats SET status = 'held', held_until = now() + interval '10 minutes', held_by = $2,
         payment_id = CASE WHEN held_by = $2 THEN payment_id END
       WHERE id = ANY($1)`,
      [newSeats.map((seat) => seat.id), userId],
    );
  });
  res.status(201).json({ heldSeatIds: seatIds });
});

// My tickets: each booking, joined with its event and its seats
bookingsRouter.get("/bookings", requireUser, async (_req, res) => {
  const result = await pool.query(
    `SELECT bookings.id, bookings.amount, bookings.event_id,
       events.name, events.venue, events.starts_at,
       array_agg(seats.seat_number ORDER BY seats.seat_number) AS seat_numbers
     FROM bookings
     JOIN events ON events.id = bookings.event_id
     JOIN seats ON seats.booking_id = bookings.id
     WHERE bookings.user_id = $1
     GROUP BY bookings.id, events.id
     ORDER BY events.starts_at, bookings.id`,
    [res.locals.user.id],
  );
  res.json(result.rows);
});

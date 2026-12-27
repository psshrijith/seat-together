import { Router } from "express";
import { checkId } from "../checkId.ts";
import { pool } from "../db.ts";
import { requireUser } from "../sessions.ts";

export const bookingsRouter = Router();
bookingsRouter.param("id", checkId);

// Hold seats for 10 minutes
bookingsRouter.post("/events/:id/bookings", requireUser, async (req, res) => {
  const seatIds = req.body?.seatIds;
  if (!Array.isArray(seatIds) || seatIds.length === 0 || !seatIds.every(Number.isInteger)) {
    res.status(400).json({ error: "Choose at least one seat" });
    return;
  }

  // One connection for the whole booking, so all the steps belong together
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Step 1: read the seats and lock them
    const result = await client.query(
      `SELECT id, status = 'sold' OR (status = 'held' AND held_until > now()) AS is_taken
       FROM seats WHERE event_id = $1 AND id = ANY($2) ORDER BY id FOR UPDATE`,
      [req.params.id, seatIds],
    );
    if (result.rows.length !== seatIds.length) {
      await client.query("ROLLBACK");
      res.status(404).json({ error: "Seat not found" });
      return;
    }

    // Step 2: check they are free
    const isTaken = result.rows.some((item) => item.is_taken);
    if (isTaken) {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "Someone already took one of these seats" });
      return;
    }

    // Step 3: hold them
    await client.query(
      `UPDATE seats SET status = 'held', held_until = now() + interval '10 minutes', held_by = $2
       WHERE id = ANY($1)`,
      [seatIds, res.locals.user.id],
    );

    // Step 4: save everything and unlock the seats
    await client.query("COMMIT");
    res.status(201).json({ heldSeatIds: seatIds });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
});

// A pretend payment for now: it sells the seats this user is holding
bookingsRouter.post("/events/:id/pay", requireUser, async (req, res) => {
  const userId = res.locals.user.id;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Step 1: find the seats this user is holding, and lock them
    const held = await client.query(
      `SELECT id, price FROM seats
       WHERE event_id = $1 AND held_by = $2 AND status = 'held' AND held_until > now()
       ORDER BY id FOR UPDATE`,
      [req.params.id, userId],
    );
    if (held.rows.length === 0) {
      await client.query("ROLLBACK");
      res.status(409).json({ error: "You have no held seats. The 10 minutes may have ended" });
      return;
    }

    // Step 2: create the booking
    const amount = held.rows.reduce((sum, seat) => sum + seat.price, 0);
    const booking = await client.query(
      "INSERT INTO bookings (user_id, event_id, amount) VALUES ($1, $2, $3) RETURNING id",
      [userId, req.params.id, amount],
    );
    const bookingId = booking.rows[0].id;

    // Step 3: mark the seats as sold, and tag them with the booking
    await client.query(
      "UPDATE seats SET status = 'sold', held_until = NULL, booking_id = $2 WHERE id = ANY($1)",
      [held.rows.map((seat) => seat.id), bookingId],
    );

    await client.query("COMMIT");
    res.status(201).json({ bookingId });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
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

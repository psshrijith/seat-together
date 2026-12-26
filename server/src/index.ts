import cookieParser from "cookie-parser";
import express from "express";
import { authRouter } from "./auth.ts";
import { pool } from "./db.ts";
import { findUser, requireUser } from "./sessions.ts";
import { userInfo } from "node:os";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/auth", authRouter);

// Runs first for every route with :id, so /events/abc gives 404 and doesn't crash
app.param("id", (_req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  next();
});

app.get("/events", async (_req, res) => {
  const result = await pool.query(
    `SELECT events.id, events.name, events.venue, events.starts_at,
       MIN(seats.price) AS from_price,
       COUNT(seats.id) FILTER (
         WHERE seats.status = 'available' OR (seats.status = 'held' AND seats.held_until <= now())
       )::int AS seats_left
     FROM events LEFT JOIN seats ON seats.event_id = events.id
     GROUP BY events.id
     ORDER BY events.starts_at`,
  );
  res.json(result.rows);
});

app.get("/events/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [req.params.id]);
  if (result.rows.length === 0) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json(result.rows[0]);
});

app.get("/events/:id/seats", async (req, res) => {
  const user = await findUser(req);
  const result = await pool.query(
    // A hold that has ended counts as available
    `SELECT id, event_id, seat_number, price,
       CASE WHEN status = 'held' AND held_until <= now() THEN 'available' ELSE status END AS status,
       COALESCE(status = 'held' AND held_until > now() AND held_by = $2, false) AS is_mine
     FROM seats WHERE event_id = $1 ORDER BY seat_number`,
    [req.params.id, user?.id],
  );
  res.json(result.rows);
});

app.post("/events/:id/bookings", requireUser, async (req, res) => {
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
app.post("/events/:id/pay", requireUser, async (req, res) => {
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
    // TODO: add up the price of every seat in held.rows. You did this in SeatMap.tsx
    const amount = held.rows.reduce((sum, seat) => sum + seat.price, 0)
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
app.get("/bookings", requireUser, async (_req, res) => {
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

app.listen(3000, () => console.log("Running on http://localhost:3000"));
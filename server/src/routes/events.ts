import { Router } from "express";
import { checkId } from "../middleware/checkId.ts";
import { pool } from "../db.ts";
import { findUser } from "../sessions.ts";

// Every address here starts with /events
export const eventsRouter = Router();
eventsRouter.param("id", checkId);

eventsRouter.get("/", async (_req, res) => {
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

eventsRouter.get("/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [req.params.id]);
  if (result.rows.length === 0) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json(result.rows[0]);
});

eventsRouter.get("/:id/seats", async (req, res) => {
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

import express from "express";
import { pool } from "./db.ts";

const app = express();
app.use(express.json());

app.get("/events/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [req.params.id]);
  if (result.rows.length === 0) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json(result.rows[0]);
});

app.get("/events/:id/seats", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM seats WHERE event_id=$1 ORDER BY seat_number",
    [req.params.id],
  );
  res.json(result.rows);
});

app.post("/events/:id/bookings", async (req, res) => {
  const seatIds = req.body?.seatIds;
  if (!Array.isArray(seatIds) || seatIds.length === 0 || !seatIds.every(Number.isInteger)) {
    res.status(400).json({ error: "Choose at least one seat" });
    return;
  }

  // Step 1: read the seats
  const result = await pool.query(
    "SELECT * FROM seats WHERE event_id = $1 AND id = ANY($2)",
    [req.params.id, seatIds],
  );
  if (result.rows.length !== seatIds.length) {
    res.status(404).json({ error: "Seat not found" });
    return;
  }

  // Step 2: check they are free
  const isTaken = result.rows.some((item) => item.status === "sold");
  if (isTaken) {
    res.status(409).json({ error: "Someone already booked one of these seats" });
    return;
  }

  // Step 3: book them
  await pool.query("UPDATE seats SET status = 'sold' WHERE id = ANY($1)", [seatIds]);

  res.status(201).json({ bookedSeatIds: seatIds });
});

app.listen(3000, () => console.log("Running on http://localhost:3000"));
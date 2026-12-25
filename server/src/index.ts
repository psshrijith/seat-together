import express from "express";
import { pool } from "./db.ts";

const app = express();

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

app.listen(3000, () => console.log("Running on http://localhost:3000"));
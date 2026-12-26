// Ravi and Meera try to book seat A3 at the same moment.
// Test data only: this makes A3 available again first. The server must be running.
import { pool } from "./db.ts";

const { rows } = await pool.query(
  "UPDATE seats SET status = 'available', held_until = NULL WHERE event_id = 1 AND seat_number = 'A3' RETURNING id",
);
await pool.end();
const seatId = rows[0].id;

async function book(name: string) {
  const response = await fetch("http://localhost:3000/events/1/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seatIds: [seatId] }),
  });
  return { name, status: response.status, reply: JSON.stringify(await response.json()) };
}

console.table(await Promise.all([book("Ravi"), book("Meera")]));

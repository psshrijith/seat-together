// Ravi and Meera try to book seat A3 at the same moment.
// Test data only: this makes A3 available again first. The server must be running.
import { pool } from "./db.ts";

const SERVER = "http://localhost:3000";

const post = (path: string, data: unknown, cookie = "") =>
  fetch(SERVER + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(data),
  });

// Use a test account, creating it the first time
async function getCookie(name: string) {
  const account = {
    name,
    email: `race-${name.toLowerCase()}@example.com`,
    password: "race-test-only",
  };
  let response = await post("/auth/signup", account);
  if (response.status === 409) response = await post("/auth/login", account);
  if (!response.ok) throw new Error(`Could not log in as ${name}: ${response.status}`);
  return response.headers.getSetCookie()[0].split(";")[0];
}

const [ravi, meera] = await Promise.all([getCookie("Ravi"), getCookie("Meera")]);

const { rows } = await pool.query(
  `UPDATE seats SET status = 'available', held_until = NULL, held_by = NULL, payment_id = NULL
   WHERE event_id = 1 AND seat_number = 'A3' RETURNING id`,
);
await pool.end();

async function book(name: string, cookie: string) {
  const response = await post("/events/1/bookings", { seatIds: [rows[0].id] }, cookie);
  return { name, status: response.status, reply: JSON.stringify(await response.json()) };
}

console.table(await Promise.all([book("Ravi", ravi), book("Meera", meera)]));

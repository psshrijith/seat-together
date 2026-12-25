import { readFile } from "node:fs/promises";
import { pool } from "./db.ts";

const sql = await readFile(new URL("../../db/seed.sql", import.meta.url), "utf8");

try {
  await pool.query(sql);
  const { rows } = await pool.query(
    "SELECT event_id, seat_number, price, status FROM seats ORDER BY id",
  );
  console.table(rows);
} finally {
  await pool.end();
}

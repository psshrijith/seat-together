import { readFile } from "node:fs/promises";
import { pool } from "./db.ts";

const readSql = (file: string) => readFile(new URL(`../../db/${file}`, import.meta.url), "utf8");

try {
  await pool.query(await readSql("seed.sql"));
  await pool.query(await readSql("more-events.sql"));
  const { rows } = await pool.query(
    "SELECT event_id, seat_number, price, status FROM seats ORDER BY id",
  );
  console.table(rows);
} finally {
  await pool.end();
}

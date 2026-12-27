import { readFile } from "node:fs/promises";
import { pool } from "./db.ts";

const sql = await readFile(new URL("../../db/more-events.sql", import.meta.url), "utf8");

try {
  const result = await pool.query(sql);
  console.log(`Added ${result.rowCount} seats`);
  const { rows } = await pool.query("SELECT id, name, venue FROM events ORDER BY starts_at");
  console.table(rows);
} finally {
  await pool.end();
}

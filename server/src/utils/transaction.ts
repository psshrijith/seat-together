import type { PoolClient } from "pg";
import { pool } from "../db.ts";

// Runs all the steps on one connection. If any step throws, none of them is saved
export async function inTransaction<T>(steps: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await steps(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// Throw this inside a transaction to undo it and send this answer to the browser
export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

import pg from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString || connectionString.includes("USER:PASSWORD@HOST")) {
  throw new Error("Set your real DATABASE_URL in server/.env first");
}

export const pool = new pg.Pool({ connectionString });

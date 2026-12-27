import { createHash, randomBytes } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { pool } from "./db.ts";

const COOKIE_NAME = "session";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;

// We save only this hash, so a stolen database can't be used to log in
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Give the browser a new wristband
export async function createSession(res: Response, userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SEVEN_DAYS_MS);
  await pool.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [
    hashToken(token),
    userId,
    expiresAt,
  ]);
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, expires: expiresAt });
}

// Cut the wristband (log out)
export async function deleteSession(req: Request, res: Response) {
  const token = req.cookies[COOKIE_NAME];
  if (typeof token === "string") {
    await pool.query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  }
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

// Whose wristband is this? Returns undefined if nobody is logged in
export async function findUser(req: Request) {
  const token = req.cookies[COOKIE_NAME];
  if (typeof token !== "string") return undefined;
  const { rows } = await pool.query(
    `SELECT users.id, users.name, users.email
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token_hash = $1 AND sessions.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0];
}

// Check the wristband. Put this before any route that needs a logged-in user
export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const user = await findUser(req);
  if (!user) {
    res.status(401).json({ error: "Please log in" });
    return;
  }
  res.locals.user = user;
  next();
}

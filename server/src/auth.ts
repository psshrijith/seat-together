import argon2 from "argon2";
import { Router } from "express";
import { pool } from "./db.ts";

export const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "Name, email and password are required" });
    return;
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanName || !cleanEmail.includes("@")) {
    res.status(400).json({ error: "Enter your name and a valid email" });
    return;
  }
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: "Use a password with 8 to 128 characters" });
    return;
  }

  // TODO 1: replace "CHANGE_ME" with the hashed password: await argon2.hash(...)
  const passwordHash = await argon2.hash(password);

  // If the email already exists, this adds nothing and returns no rows
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, name, email`,
    [cleanName, cleanEmail, passwordHash],
  );
  if (result.rows.length === 0) {
    // TODO 2: 500 means "the server broke". Which number did we use for a taken seat?
    res.status(500).json({ error: "This email is already registered" });
    return;
  }
  res.status(201).json(result.rows[0]);
});

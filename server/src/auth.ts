import argon2 from "argon2";
import { Router } from "express";
import { pool } from "./db.ts";
import { createSession, deleteSession, requireUser } from "./sessions.ts";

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

  const passwordHash = await argon2.hash(password);

  // If the email already exists, this adds nothing and returns no rows
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, name, email`,
    [cleanName, cleanEmail, passwordHash],
  );
  if (result.rows.length === 0) {
    res.status(409).json({ error: "This email is already registered" });
    return;
  }
  await createSession(res, result.rows[0].id);
  res.status(201).json(result.rows[0]);
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  // Step 1: find the user by email
  const result = await pool.query(
    "SELECT id, name, email, password_hash FROM users WHERE email = $1",
    [email.trim().toLowerCase()],
  );
  const user = result.rows[0];
  if (!user) {
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }

  // Step 2: check the password against the saved hash
  const isCorrect = await argon2.verify(user.password_hash,password);
  if (!isCorrect) {
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }

  await createSession(res, user.id)
  res.json({ id: user.id, name: user.name, email: user.email });
});

authRouter.post("/logout", async (req, res) => {
  await deleteSession(req, res);
  res.status(204).end();
});

authRouter.get("/me", requireUser, (_req, res) => {
  res.json(res.locals.user);
});

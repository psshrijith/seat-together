import { Router } from "express";
import { pool } from "../db.ts";
import { time } from "node:console";

export const healthRouter = Router();

healthRouter.get("/health", async (req, res) => {
  await pool.query(`SELECT 1`);
  res.json({ status: "ok", time: new Date()});
});

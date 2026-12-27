import type { NextFunction, Request, Response } from "express";

// Runs first for every route with :id, so /events/abc gives 404 and doesn't crash
export function checkId(_req: Request, res: Response, next: NextFunction, id: string) {
  if (!/^\d{1,9}$/.test(id)) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  next();
}

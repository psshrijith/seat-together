import type { NextFunction, Request, Response } from "express";
import { RazorpayError } from "../razorpay.ts";
import { HttpError } from "../utils/transaction.ts";

// Four parameters tell Express that this function handles errors. Every error from a route ends here
export function sendError(error: unknown, _req: Request, res: Response, next: NextFunction) {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
  } else if (error instanceof RazorpayError) {
    console.error(error);
    res.status(502).json({
      error: "We can't reach the payment service. If you already paid, don't pay again. Try later",
    });
  } else {
    next(error);
  }
}

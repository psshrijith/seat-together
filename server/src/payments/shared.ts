import type { pool } from "../db.ts";

export type Payment = {
  id: number;
  user_id: number;
  event_id: number;
  amount: number;
  status: "created" | "paid" | "failed" | "refund_pending" | "refunded";
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
};

export type HeldSeat = { id: number; price: number; payment_id: number | null };
export type Database = Pick<typeof pool, "query">;

export const addPrices = (seats: HeldSeat[]) => seats.reduce((sum, seat) => sum + seat.price, 0);

// What if the seats can't be given? Give the money back
import { pool } from "../db.ts";
import { refundPayment } from "../razorpay.ts";
import type { Payment } from "./shared.ts";

export async function finishRefund(payment: Payment) {
  await refundPayment(payment.razorpay_payment_id!, payment.amount);
  await pool.query("UPDATE payments SET status = 'refunded' WHERE id = $1", [payment.id]);
}

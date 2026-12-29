import { pool } from "../db.ts";
import { findSuccessfulPayment } from "../razorpay.ts";
import { settlePayment } from "./settlePayment.ts";
import type { Payment } from "./shared.ts";

// Ask Razorpay about a bill that we think is unpaid. The user may have paid and closed the tab
export async function checkOpenPayment(payment: Payment) {
  const paidWith = await findSuccessfulPayment(payment.razorpay_order_id, payment.amount);
  return paidWith ? settlePayment(payment.id, paidWith) : "unpaid";
}

export async function findPaymentByOrder(orderId: string, userId: number) {
  const { rows } = await pool.query<Payment>(
    "SELECT * FROM payments WHERE razorpay_order_id = $1 AND user_id = $2",
    [orderId, userId],
  );
  return rows[0] as Payment | undefined;
}

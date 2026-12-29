import { pool } from "../db.ts";
import { createOrder, razorpayKeyId } from "../razorpay.ts";
import { inTransaction } from "../utils/transaction.ts";
import { checkNothingChanged, findHeldSeats, findSameBill } from "./billChecks.ts";
import { checkOpenPayment } from "./checkPayment.ts";
import type { Payment } from "./shared.ts";

// The user clicked Pay. Write the bill
export async function startPayment(
  userId: number,
  eventId: number,
  seatIds: number[],
  amount: number,
) {
  // Look for old bills before writing a new one, so nobody pays twice
  const { rows: openPayments } = await pool.query<Payment>(
    `SELECT * FROM payments WHERE user_id = $1 AND event_id = $2 AND status = 'created'
       AND created_at > now() - interval '1 day' ORDER BY id`,
    [userId, eventId],
  );
  for (const payment of openPayments) {
    const status = await checkOpenPayment(payment);
    if (status !== "unpaid") return { status, amount: payment.amount };
  }

  const checkout = (orderId: string) => ({
    status: "created" as const,
    amount,
    orderId,
    keyId: razorpayKeyId,
  });

  const seats = await findHeldSeats(pool, userId, eventId);
  checkNothingChanged(seats, seatIds, amount);
  const sameBill = await findSameBill(pool, seats);
  if (sameBill) return checkout(sameBill.razorpay_order_id);

  // No seat is locked here, because Razorpay may be slow and others would have to wait
  const orderId = await createOrder(amount);

  return inTransaction(async (client) => {
    // Things may have changed while we waited for Razorpay, so check again
    const lockedSeats = await findHeldSeats(client, userId, eventId, "FOR UPDATE");
    checkNothingChanged(lockedSeats, seatIds, amount);
    const otherTabsBill = await findSameBill(client, lockedSeats);
    if (otherTabsBill) return checkout(otherTabsBill.razorpay_order_id);

    const bill = await client.query(
      `INSERT INTO payments (user_id, event_id, amount, razorpay_order_id)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [userId, eventId, amount, orderId],
    );
    // A seat gets 10 more minutes on its first bill only. Otherwise, clicking Pay would hold it forever
    await client.query(
      `UPDATE seats SET payment_id = $2,
         held_until = CASE WHEN payment_id IS NULL THEN now() + interval '10 minutes' ELSE held_until END
       WHERE id = ANY($1)`,
      [lockedSeats.map((seat) => seat.id), bill.rows[0].id],
    );
    return checkout(orderId);
  });
}

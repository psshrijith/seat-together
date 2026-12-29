import { inTransaction } from "../utils/transaction.ts";
import { finishRefund } from "./refund.ts";
import { addPrices, type HeldSeat, type Payment } from "./shared.ts";

// The money has arrived. Give the user their seats, or give the money back
export async function settlePayment(paymentId: number, razorpayPaymentId: string) {
  const payment = await inTransaction<Payment>(async (client) => {
    // Lock the bill, so two reports of the same payment can't both sell the seats
    const bill = await client.query("SELECT * FROM payments WHERE id = $1 FOR UPDATE", [paymentId]);
    const { user_id, event_id, amount, status } = bill.rows[0] as Payment;
    if (status !== "created" && status !== "failed") return bill.rows[0];

    // held_until isn't checked: if the time ended but nobody took the seats, they are still theirs
    const { rows: seats } = await client.query<HeldSeat>(
      `SELECT id, price, payment_id FROM seats
       WHERE payment_id = $1 AND held_by = $2 AND status = 'held' ORDER BY id FOR UPDATE`,
      [paymentId, user_id],
    );

    // A seat that someone else took has left this bill, so the prices no longer add up
    if (seats.length === 0 || addPrices(seats) !== amount) {
      const result = await client.query(
        `UPDATE payments SET status = 'refund_pending', razorpay_payment_id = $2
         WHERE id = $1 RETURNING *`,
        [paymentId, razorpayPaymentId],
      );
      return result.rows[0];
    }

    const booking = await client.query(
      "INSERT INTO bookings (user_id, event_id, amount) VALUES ($1, $2, $3) RETURNING id",
      [user_id, event_id, amount],
    );
    await client.query(
      "UPDATE seats SET status = 'sold', held_until = NULL, booking_id = $2 WHERE id = ANY($1)",
      [seats.map((seat) => seat.id), booking.rows[0].id],
    );
    const result = await client.query(
      `UPDATE payments SET status = 'paid', razorpay_payment_id = $2, booking_id = $3
       WHERE id = $1 RETURNING *`,
      [paymentId, razorpayPaymentId, booking.rows[0].id],
    );
    return result.rows[0];
  });

  if (payment.status === "refund_pending") {
    // If this fails, the bill still says refund_pending, so jobs.ts tries again
    await finishRefund(payment).catch((error) => console.error("Refund will be retried:", error));
  }
  return payment.status === "paid" ? "paid" : "refunded";
}

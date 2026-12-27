import { pool } from "./db.ts";
import { createOrder, findSuccessfulPayment, razorpayKeyId, refundPayment } from "./razorpay.ts";
import { HttpError, inTransaction } from "./utils/transaction.ts";

type Payment = {
  id: number;
  user_id: number;
  event_id: number;
  amount: number;
  status: "created" | "paid" | "failed" | "refund_pending" | "refunded";
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
};

type HeldSeat = { id: number; price: number; payment_id: number | null };
type Database = Pick<typeof pool, "query">;

const addPrices = (seats: HeldSeat[]) => seats.reduce((sum, seat) => sum + seat.price, 0);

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

export async function finishRefund(payment: Payment) {
  await refundPayment(payment.razorpay_payment_id!, payment.amount);
  await pool.query("UPDATE payments SET status = 'refunded' WHERE id = $1", [payment.id]);
}

// Ask Razorpay about a bill that we think is unpaid. The user may have paid and closed the tab
export async function checkOpenPayment(payment: Payment) {
  const paidWith = await findSuccessfulPayment(payment.razorpay_order_id, payment.amount);
  return paidWith ? settlePayment(payment.id, paidWith) : "unpaid";
}

async function findHeldSeats(db: Database, userId: number, eventId: number, lock = "") {
  const { rows } = await db.query<HeldSeat>(
    `SELECT id, price, payment_id FROM seats
     WHERE event_id = $1 AND held_by = $2 AND status = 'held' AND held_until > now()
     ORDER BY id ${lock}`,
    [eventId, userId],
  );
  return rows;
}

// Nobody should pay for seats, or an amount, that they didn't see on the screen
function checkNothingChanged(seats: HeldSeat[], seatIds: number[], amount: number) {
  if (seats.length === 0) {
    throw new HttpError(409, "You have no held seats. The 10 minutes may have ended");
  }
  const isSame = seats.length === seatIds.length && seats.every(({ id }) => seatIds.includes(id));
  if (!isSame || addPrices(seats) !== amount) {
    throw new HttpError(409, "Your seats have changed. Check the new total, then pay again");
  }
}

// The unpaid bill for exactly these seats, if there is one
async function findSameBill(db: Database, seats: HeldSeat[]) {
  const billId = seats[0].payment_id;
  if (!billId || seats.some((seat) => seat.payment_id !== billId)) return undefined;
  const { rows } = await db.query<Payment>(
    "SELECT * FROM payments WHERE id = $1 AND status = 'created' AND amount = $2",
    [billId, addPrices(seats)],
  );
  return rows[0];
}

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

export async function findPaymentByOrder(orderId: string, userId: number) {
  const { rows } = await pool.query<Payment>(
    "SELECT * FROM payments WHERE razorpay_order_id = $1 AND user_id = $2",
    [orderId, userId],
  );
  return rows[0] as Payment | undefined;
}

export type { Payment };

// Small checks that startPayment uses before it writes a bill
import { HttpError } from "../utils/transaction.ts";
import { addPrices, type Database, type HeldSeat, type Payment } from "./shared.ts";

export async function findHeldSeats(db: Database, userId: number, eventId: number, lock = "") {
  const { rows } = await db.query<HeldSeat>(
    `SELECT id, price, payment_id FROM seats
     WHERE event_id = $1 AND held_by = $2 AND status = 'held' AND held_until > now()
     ORDER BY id ${lock}`,
    [eventId, userId],
  );
  return rows;
}

// Nobody should pay for seats, or an amount, that they didn't see on the screen
export function checkNothingChanged(seats: HeldSeat[], seatIds: number[], amount: number) {
  if (seats.length === 0) {
    throw new HttpError(409, "You have no held seats. The 10 minutes may have ended");
  }
  const isSame = seats.length === seatIds.length && seats.every(({ id }) => seatIds.includes(id));
  if (!isSame || addPrices(seats) !== amount) {
    throw new HttpError(409, "Your seats have changed. Check the new total, then pay again");
  }
}

// The unpaid bill for exactly these seats, if there is one
export async function findSameBill(db: Database, seats: HeldSeat[]) {
  const billId = seats[0].payment_id;
  if (!billId || seats.some((seat) => seat.payment_id !== billId)) return undefined;
  const { rows } = await db.query<Payment>(
    "SELECT * FROM payments WHERE id = $1 AND status = 'created' AND amount = $2",
    [billId, addPrices(seats)],
  );
  return rows[0];
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { startPayment, verifyPayment } from "../../api";
import type { PaymentResult, Seat } from "../../types";
import { openCheckout } from "../../utils/openCheckout";

async function pay(eventId: number, seats: Seat[]): Promise<PaymentResult> {
  const amount = seats.reduce((sum, seat) => sum + seat.price, 0);
  const seatIds = seats.map((seat) => seat.id);

  // Step 1: our server writes the bill. An earlier payment may turn out to be finished already
  const bill = await startPayment(eventId, seatIds, amount);
  if (bill.status !== "created") return bill;

  // Step 2: the user pays in Razorpay's window
  const proof = await openCheckout(bill);
  if (!proof) return { status: "cancelled", amount };

  // Step 3: our server checks the proof, and only then sells the seats
  return verifyPayment(proof);
}

export function usePayment(eventId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (seats: Seat[]) => pay(eventId, seats),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["seats", eventId] }),
  });
}

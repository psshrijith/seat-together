import { mainButton } from "../../constants";
import type { HeldSeatsProps } from "../../types";
import { SeatList } from "./SeatList";
import { TicketCard } from "./TicketCard";

export function HeldSeats({ seats, isPaying, onPay }: HeldSeatsProps) {
  const amountToPay = seats.reduce((sum, seat) => sum + seat.price, 0);

  return (
    <TicketCard
      look="bg-pick"
      footer={
        <button onClick={onPay} disabled={isPaying} className={mainButton}>
          {isPaying ? "Paying..." : `Pay ₹${amountToPay}`}
        </button>
      }
    >
      <h2 className="text-2xl font-extrabold tracking-tight">Held for you</h2>
      <p>Pay within 10 minutes to keep them.</p>
      <SeatList seats={seats} />
    </TicketCard>
  );
}

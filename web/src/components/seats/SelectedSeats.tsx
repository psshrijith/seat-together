import { mainButton } from "../../constants";
import type { SelectedSeatsProps } from "../../types";
import { SeatList } from "./SeatList";
import { TicketCard } from "./TicketCard";

export function SelectedSeats({ seats, isBooking, error, onBook }: SelectedSeatsProps) {
  const seatCount = seats.length === 1 ? "1 seat" : `${seats.length} seats`;

  return (
    <TicketCard
      look="bg-card"
      footer={
        <button onClick={onBook} disabled={seats.length === 0 || isBooking} className={mainButton}>
          {isBooking ? "Booking..." : seats.length === 0 ? "Book" : `Book ${seatCount}`}
        </button>
      }
    >
      <h2 className="text-2xl font-extrabold tracking-tight">Your seats</h2>
      {seats.length === 0 ? (
        <p className="mt-1 text-muted">
          Tap a seat to add it here. We'll hold it for 10 minutes while you pay.
        </p>
      ) : (
        <SeatList seats={seats} />
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-danger/10 p-4 text-danger">
          {error.message}
        </p>
      )}
    </TicketCard>
  );
}

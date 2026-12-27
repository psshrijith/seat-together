import { EventPhoto } from "../events/EventPhoto";
import { formatDate } from "../../utils/formatDate";
import type { TicketProps } from "../../types";

export function Ticket({ booking }: TicketProps) {
  return (
    <article className="grid overflow-hidden rounded-2xl bg-card sm:grid-cols-[14rem_1fr_auto]">
      <div className="relative h-36 overflow-hidden bg-ink sm:h-auto">
        <EventPhoto eventId={booking.event_id} />
      </div>
      <div className="p-6">
        <h2 className="text-2xl font-bold">{booking.name}</h2>
        <p className="mt-1 text-muted">{booking.venue}</p>
        <p className="text-muted">{formatDate(booking.starts_at)}</p>
        <p className="mt-4">Paid ₹{booking.amount}</p>
      </div>
      <div className="flex flex-col justify-center border-t-2 border-dashed border-line bg-pick px-8 py-5 sm:border-t-0 sm:border-l-2 sm:text-center">
        <p>{booking.seat_numbers.length === 1 ? "Seat" : "Seats"}</p>
        <p className="text-3xl font-extrabold">{booking.seat_numbers.join(", ")}</p>
      </div>
    </article>
  );
}

import { EventPhoto } from "../events/EventPhoto";
import { formatDate } from "../../utils/formatDate";
import type { TicketProps } from "../../types";

export function Ticket({ booking }: TicketProps) {
  return (
    <article className="ticket grid overflow-hidden rounded-2xl bg-card text-ink sm:grid-cols-[15rem_1fr_11rem]">
      <div className="relative h-40 overflow-hidden bg-ink sm:h-auto">
        <EventPhoto eventId={booking.event_id} />
      </div>
      <div className="p-6 sm:p-8">
        <h2 className="text-3xl leading-none font-extrabold tracking-tight">{booking.name}</h2>
        <p className="mt-3 text-muted">{booking.venue}</p>
        <p className="text-muted">{formatDate(booking.starts_at)}</p>
        <p className="mt-6 font-bold">Paid ₹{booking.amount}</p>
      </div>
      {/* The part you tear off. The two round cuts mark where: at the sides on a phone, top and bottom on a wide screen */}
      <div className="relative flex flex-col justify-center border-t-2 border-dashed border-ink/40 bg-pick p-6 sm:border-t-0 sm:border-l-2 sm:text-center">
        <span className="absolute -top-3.5 -left-3.5 size-6 rounded-full bg-ink" />
        <span className="absolute -top-3.5 -right-3.5 size-6 rounded-full bg-ink sm:top-auto sm:right-auto sm:-bottom-3.5 sm:-left-3.5" />
        <p>{booking.seat_numbers.length === 1 ? "Seat" : "Seats"}</p>
        <p className="text-4xl leading-tight font-extrabold tracking-tight">
          {booking.seat_numbers.join(", ")}
        </p>
      </div>
    </article>
  );
}

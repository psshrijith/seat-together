import { Link } from "react-router-dom";
import { Availability } from "./Availability";
import { EventPhoto } from "./EventPhoto";
import { formatDay, formatMonth, formatTime } from "../../utils/formatDate";
import type { EventProps } from "../../types";

export function EventCard({ event }: EventProps) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="group block overflow-hidden rounded-2xl bg-card transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/15"
    >
      <div className="relative h-56 overflow-hidden bg-ink">
        <EventPhoto
          eventId={event.id}
          className="transition-transform duration-700 group-hover:scale-110"
        />
        <p className="absolute top-4 left-4 rounded-lg bg-card px-3 py-2 text-center">
          <span className="block text-2xl leading-none font-extrabold">
            {formatDay(event.starts_at)}
          </span>
          <span className="block text-sm">{formatMonth(event.starts_at)}</span>
        </p>
      </div>
      <div className="p-5">
        <h3 className="text-2xl font-bold group-hover:text-brand">{event.name}</h3>
        <p className="mt-1 text-muted">{event.venue}</p>
        <p className="text-muted">{formatTime(event.starts_at)}</p>
        <p className="mt-4 border-t-2 border-dashed border-line pt-4 font-bold">
          <Availability event={event} />
        </p>
      </div>
    </Link>
  );
}

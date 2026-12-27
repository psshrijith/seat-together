import { Link } from "react-router-dom";
import { Availability } from "./Availability";
import { EventPhoto } from "./EventPhoto";
import { formatDay, formatMonth, formatTime } from "../../utils/formatDate";
import type { EventProps } from "../../types";

// A poster: the photo fades into the dark lower part, where the words are
export function EventCard({ event }: EventProps) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="group relative flex aspect-4/5 flex-col justify-between overflow-hidden rounded-2xl p-6"
    >
      <div className="absolute inset-x-0 top-0 h-3/5 overflow-hidden">
        <EventPhoto
          eventId={event.id}
          className="transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-b from-ink/60 via-transparent to-ink" />
      </div>
      {/* Drawn on top of the photo, so the photo can't hide it */}
      <div className="absolute inset-0 rounded-2xl border border-white/15 transition-colors duration-300 group-hover:border-pick" />

      <p className="relative">
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {formatDay(event.starts_at)}
        </span>
        <span className="block text-lg">{formatMonth(event.starts_at)}</span>
      </p>
      <div className="relative">
        <h3 className="text-3xl leading-none font-extrabold tracking-tight">{event.name}</h3>
        <p className="mt-3 text-white/80">{event.venue}</p>
        <p className="text-white/80">{formatTime(event.starts_at)}</p>
        <p className="mt-4 font-bold text-pick">
          <Availability event={event} />
        </p>
      </div>
    </Link>
  );
}

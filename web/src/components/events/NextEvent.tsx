import { Link } from "react-router-dom";
import { Availability } from "./Availability";
import { EventPhoto } from "./EventPhoto";
import { formatDate } from "../../utils/formatDate";
import type { EventProps } from "../../types";

export function NextEvent({ event }: EventProps) {
  return (
    <section className="relative flex min-h-[70vh] items-end overflow-hidden bg-ink text-white">
      <EventPhoto eventId={event.id} className="animate-slow-zoom" />
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-ink/10" />
      <div className="relative mx-auto w-full max-w-6xl animate-rise px-4 pt-32 pb-12">
        <h1 className="text-6xl leading-none font-extrabold tracking-tight sm:text-8xl">
          {event.name}
        </h1>
        <p className="mt-5 text-lg">{event.venue}</p>
        <p className="text-lg">{formatDate(event.starts_at)}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            to={`/events/${event.id}`}
            className="rounded-lg bg-pick px-8 py-4 text-lg font-bold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Choose seats
          </Link>
          <p>
            <Availability event={event} />
          </p>
        </div>
      </div>
    </section>
  );
}

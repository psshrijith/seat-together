import { Link } from "react-router-dom";
import { Availability } from "./Availability";
import { EventPhoto } from "./EventPhoto";
import { formatDate } from "../../utils/formatDate";
import type { EventProps } from "../../types";

export function NextEvent({ event }: EventProps) {
  return (
    <section className="relative -mt-18 flex min-h-[85vh] items-end overflow-hidden">
      <EventPhoto eventId={event.id} className="animate-slow-zoom" />
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-ink/10" />
      <div className="relative mx-auto w-full max-w-6xl animate-rise px-4 pt-40 pb-16">
        <h1 className="text-6xl leading-none font-extrabold tracking-tight sm:text-9xl">
          {event.name}
        </h1>
        <p className="mt-6 text-xl">{event.venue}</p>
        <p className="text-xl text-white/80">{formatDate(event.starts_at)}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            to={`/events/${event.id}`}
            className="rounded-xl bg-pick px-8 py-4 text-lg font-bold text-ink shadow-[0_8px_40px] shadow-pick/30 transition hover:bg-white hover:shadow-white/20 active:scale-98"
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

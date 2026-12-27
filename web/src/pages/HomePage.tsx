import { useQuery } from "@tanstack/react-query";
import { getEvents } from "../api";
import { EventCard } from "../components/events/EventCard";
import { NextEvent } from "../components/events/NextEvent";
import { Loading } from "../components/layout/Loading";

export function HomePage() {
  const {
    data: events,
    isPending,
    isError,
  } = useQuery({ queryKey: ["events"], queryFn: getEvents });

  if (isPending) return <Loading label="Loading events" />;
  if (isError) return <p className="p-10 text-center text-lg">Could not load the events.</p>;
  if (events.length === 0)
    return <p className="p-10 text-center">No events yet. Please check back soon.</p>;

  // The server sorts by date, so the first event is the next one
  const [nextEvent, ...otherEvents] = events;

  return (
    <>
      <NextEvent event={nextEvent} />
      {otherEvents.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-24">
          <h2 className="mb-8 text-4xl font-extrabold tracking-tight">More events</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otherEvents.map((event, index) => (
              // Each card starts a little after the one before it
              <li
                key={event.id}
                className="animate-rise"
                style={{ animationDelay: `${200 + index * 120}ms` }}
              >
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

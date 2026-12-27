import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getEvent } from "../api";
import { EventPhoto } from "../components/events/EventPhoto";
import { formatDate } from "../utils/formatDate";
import { SeatMap } from "../components/seats/SeatMap";
import { Loading } from "../components/layout/Loading";

export function EventPage() {
  // The address is /events/:eventId, so useParams() gives us that part as text
  const params = useParams();
  const eventId = Number(params.eventId);

  const {
    data: event,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => getEvent(eventId),
  });

  if (isPending) return <Loading label="Loading event" />;
  if (isError) return <p className="p-10 text-center text-danger">Could not load this event.</p>;

  return (
    <div className="relative min-h-dvh bg-ink text-white">
      {/* The photo fades into the dark hall below it */}
      <div className="absolute inset-x-0 top-0 h-112 overflow-hidden sm:h-144">
        <EventPhoto eventId={eventId} className="animate-slow-zoom" />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/20" />
      </div>
      <div className="relative mx-auto max-w-6xl px-4 pt-24 pb-16 sm:pt-40">
        <div className="mb-12 animate-rise sm:mb-16">
          <h1 className="text-6xl leading-none font-extrabold tracking-tight sm:text-8xl">
            {event.name}
          </h1>
          <p className="mt-5 text-lg">{event.venue}</p>
          <p className="text-lg font-bold text-pick">{formatDate(event.starts_at)}</p>
        </div>
        <SeatMap key={eventId} eventId={eventId} />
      </div>
    </div>
  );
}

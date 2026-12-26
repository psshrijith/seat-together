import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getEvents } from './api'
import { EventPhoto } from './EventPhoto'
import { formatDate, formatDay, formatMonth, formatTime } from './formatDate'
import type { EventSummary } from './types'

export function HomePage() {
  const { data: events, isPending, isError } = useQuery({ queryKey: ['events'], queryFn: getEvents })

  if (isPending) return <p className="p-10 text-center">Loading events...</p>
  if (isError) return <p className="p-10 text-center text-danger">Could not load the events.</p>
  if (events.length === 0) return <p className="p-10 text-center">No events yet. Please check back soon.</p>

  // The server sorts by date, so the first event is the next one
  const [nextEvent, ...otherEvents] = events

  return (
    <>
      <NextEvent event={nextEvent} />
      {otherEvents.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="mb-6 text-3xl font-extrabold tracking-tight">More events</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otherEvents.map((event, index) => (
              // Each card starts a little after the one before it
              <li key={event.id} className="animate-rise" style={{ animationDelay: `${200 + index * 120}ms` }}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function NextEvent({ event }: { event: EventSummary }) {
  return (
    <section className="relative flex min-h-[70vh] items-end overflow-hidden bg-ink text-white">
      <EventPhoto eventId={event.id} className="animate-slow-zoom" />
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-ink/10" />
      <div className="relative mx-auto w-full max-w-6xl animate-rise px-4 pt-32 pb-12">
        <h1 className="text-6xl leading-none font-extrabold tracking-tight sm:text-8xl">{event.name}</h1>
        <p className="mt-5 text-lg">{event.venue}</p>
        <p className="text-lg">{formatDate(event.starts_at)}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            to={`/events/${event.id}`}
            className="rounded-lg bg-pick px-8 py-4 text-lg font-bold text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Choose seats
          </Link>
          <p><Availability event={event} /></p>
        </div>
      </div>
    </section>
  )
}

function EventCard({ event }: { event: EventSummary }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="group block overflow-hidden rounded-2xl bg-card transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/15"
    >
      <div className="relative h-56 overflow-hidden bg-ink">
        <EventPhoto eventId={event.id} className="transition-transform duration-700 group-hover:scale-110" />
        <p className="absolute top-4 left-4 rounded-lg bg-card px-3 py-2 text-center">
          <span className="block text-2xl leading-none font-extrabold">{formatDay(event.starts_at)}</span>
          <span className="block text-sm">{formatMonth(event.starts_at)}</span>
        </p>
      </div>
      <div className="p-5">
        <h3 className="text-2xl font-bold group-hover:text-brand">{event.name}</h3>
        <p className="mt-1 text-muted">{event.venue}</p>
        <p className="text-muted">{formatTime(event.starts_at)}</p>
        <p className="mt-4 border-t-2 border-dashed border-line pt-4 font-bold"><Availability event={event} /></p>
      </div>
    </Link>
  )
}

function Availability({ event }: { event: EventSummary }) {
  if (event.seats_left === 0) return 'Sold out'
  return `From ₹${event.from_price}, ${event.seats_left} ${event.seats_left === 1 ? 'seat' : 'seats'} left`
}

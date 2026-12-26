import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getEvents } from './api'
import { formatDate } from './formatDate'

export function HomePage() {
  const { data: events, isPending, isError } = useQuery({ queryKey: ['events'], queryFn: getEvents })

  if (isPending) return <p>Loading events...</p>
  if (isError) return <p className="text-red-700">Could not load the events.</p>

  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Events</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {events.map((event) => (
          <li key={event.id}>
            <Link to={`/events/${event.id}`} className="block rounded border p-4 hover:border-emerald-700">
              <h2 className="text-lg font-bold">{event.name}</h2>
              <p className="text-slate-600">{event.venue}</p>
              <p className="text-slate-600">{formatDate(event.starts_at)}</p>
              <p className="mt-3">
                {event.seats_left === 0 ? 'Sold out' : `From ₹${event.from_price} · ${event.seats_left} seats left`}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

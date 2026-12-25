import { useQuery } from '@tanstack/react-query'
import { getEvent } from './api'
import { SeatMap } from './SeatMap'

const EVENT_ID = 1

export default function App() {
  const { data: event, isPending, isError } = useQuery({
    queryKey: ['event', EVENT_ID],
    queryFn: () => getEvent(EVENT_ID),
  })

  if (isPending) return <p className="p-8">Loading event...</p>
  if (isError) return <p className="p-8 text-red-700">Could not load this event.</p>

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">{event.name}</h1>
      <p className="mt-1 mb-8 text-slate-600">
        {event.venue} · {new Date(event.starts_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
      <SeatMap eventId={EVENT_ID} />
    </main>
  )
}

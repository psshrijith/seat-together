import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getEvent } from './api'
import { formatDate } from './formatDate'
import { SeatMap } from './SeatMap'

export function EventPage() {
  // The address is /events/:eventId, so useParams() gives us that part as text
  const params = useParams()
  // TODO 2: this is always event 1. Use params.eventId
  const eventId = Number(params.eventId)
  console.log('address says event', params.eventId)

  const { data: event, isPending, isError } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => getEvent(eventId),
  })

  if (isPending) return <p>Loading event...</p>
  if (isError) return <p className="text-red-700">Could not load this event.</p>

  return (
    <>
      <h1 className="text-3xl font-bold">{event.name}</h1>
      <p className="mt-1 mb-8 text-slate-600">
        {event.venue} · {formatDate(event.starts_at)}
      </p>
      <SeatMap key={eventId} eventId={eventId} />
    </>
  )
}
